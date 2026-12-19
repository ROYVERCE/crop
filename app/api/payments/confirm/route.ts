import { NextResponse } from "next/server";
import { parseUnits } from "viem";
import { admin, audit } from "@/lib/supabase/admin";
import { verifyPayment } from "@/lib/chain/verify";
import { computeFiat, createQuote } from "@/lib/fx";
import { runSettlement } from "@/lib/settlement";
import { confirmSchema } from "@/lib/validation";
import { rateLimit } from "@/lib/rate-limit";

export const runtime = "nodejs";

export async function POST(req: Request) {
  if (!rateLimit(req, "confirm", 20)) return NextResponse.json({ error: "Too many requests. Try again shortly." }, { status: 429 });
  const parsed = confirmSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid confirmation request." }, { status: 400 });

  let db;
  try {
    db = admin();
  } catch (error) {
    console.error("CROP Supabase configuration error:", error);
    return NextResponse.json({ error: "Backend database is not configured." }, { status: 503 });
  }
  const paymentId = parsed.data.paymentId.toLowerCase();
  const txHash = parsed.data.txHash.toLowerCase();

  const { data: tx, error: readError } = await db.from("transactions")
    .select("*, fx_quotes(exchange_rate, expires_at)")
    .eq("payment_id_hash", paymentId).maybeSingle();
  if (readError) return NextResponse.json({ error: "Payment record could not be loaded." }, { status: 503 });
  if (!tx) return NextResponse.json({ error: "Unknown payment intent." }, { status: 404 });

  if (tx.onchain_status === "confirmed") {
    if (tx.blockchain_tx_hash?.toLowerCase() !== txHash) {
      return NextResponse.json({ error: "This payment intent has already been used by another transaction." }, { status: 409 });
    }
    return NextResponse.json({ transactionId: tx.id, duplicate: true, payoutStatus: tx.payout_status });
  }

  if (!tx.sender_wallet || tx.sender_wallet === "pending" || !tx.token_address || !tx.router_address || !tx.source_chain_id) {
    return NextResponse.json({ error: "Payment intent is missing its verified chain or wallet binding." }, { status: 409 });
  }

  let verified;
  try {
    verified = await verifyPayment({
      txHash: txHash as `0x${string}`,
      paymentId: paymentId as `0x${string}`,
      chainId: Number(tx.source_chain_id),
      expectedSender: tx.sender_wallet as `0x${string}`,
      expectedToken: tx.token_address as `0x${string}`,
      expectedRouter: tx.router_address as `0x${string}`,
    });
  } catch (e) {
    const message = (e as Error).message;
    await audit("system", "verify_failed", "transaction", tx.id, { message });
    const pending = message.includes("waiting for network confirmations") || message.includes("not indexed yet");
    const transientRpc = /timeout|fetch failed|network error|connection|request failed|socket/i.test(message);
    const safeValidation = /router|token|sender|amount|event|reverted|chain ID|payment intent/i.test(message);
    const publicMessage = pending
      ? "Payment detected. Waiting for network confirmation; retry in a few seconds."
      : transientRpc
        ? "Network verification is temporarily unavailable. Your submitted transaction is not lost; retry verification shortly."
        : safeValidation
          ? message
          : "Payment could not be verified. Check the transaction and retry, or contact support.";
    return NextResponse.json({ error: publicMessage, pending: pending || transientRpc }, { status: pending ? 202 : transientRpc ? 503 : 422 });
  }

  const grossExpected = parseUnits(String(tx.usdc_amount), 6);
  if (verified.grossAmount !== grossExpected) {
    await audit("system", "amount_mismatch", "transaction", tx.id);
    return NextResponse.json({ error: "The on-chain amount does not match this payment intent." }, { status: 422 });
  }

  const savedQuote = Array.isArray(tx.fx_quotes) ? tx.fx_quotes[0] : tx.fx_quotes;
  if (!savedQuote) return NextResponse.json({ error: "The payment has no saved FX quote. Contact support before retrying." }, { status: 409 });

  let rate = Number(savedQuote.exchange_rate);
  if (new Date(savedQuote.expires_at).getTime() <= Date.now()) {
    try {
      rate = (await createQuote(tx.currency)).rate;
      await audit("system", "quote_refreshed_after_expiry", "transaction", tx.id, { oldRate: savedQuote.exchange_rate, newRate: rate });
    } catch {
      return NextResponse.json({ error: "Payment is verified, but the FX service is unavailable. Settlement is paused for safety." }, { status: 503 });
    }
  }

  const { data: updated, error: updateError } = await db.from("transactions").update({
    sender_wallet: verified.sender.toLowerCase(),
    fee_amount: Number(verified.feeAmount) / 1e6,
    fx_rate: rate,
    fiat_amount: computeFiat(Number(verified.netAmount) / 1e6, rate),
    blockchain_tx_hash: txHash,
    onchain_status: "confirmed",
  }).eq("id", tx.id).eq("onchain_status", "pending").is("blockchain_tx_hash", null).select("id").maybeSingle();

  if (updateError || !updated) {
    return NextResponse.json({ error: "Payment was already processed or could not be recorded. Check its receipt before retrying." }, { status: 409 });
  }

  await audit("system", "payment_verified", "transaction", tx.id, { block: verified.blockNumber.toString(), chainId: verified.chainId });
  let settlement;
  try {
    settlement = await runSettlement(tx.id);
  } catch (error) {
    console.error("CROP settlement worker failed after on-chain confirmation:", error);
    await db.from("transactions").update({ payout_status: "needs_review" }).eq("id", tx.id);
    await audit("system", "settlement_worker_crashed", "transaction", tx.id);
    settlement = { status: "needs_review" as const };
  }
  return NextResponse.json({
    transactionId: tx.id,
    onchainStatus: "confirmed",
    payoutStatus: settlement && "status" in settlement ? settlement.status : "pending",
  });
}
