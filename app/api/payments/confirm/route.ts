import { NextResponse } from "next/server";
import { admin, audit } from "@/lib/supabase/admin";
import { verifyPayment } from "@/lib/chain/verify";
import { computeFiat, createQuote } from "@/lib/fx";
import { runSettlement } from "@/lib/settlement";
import { confirmSchema } from "@/lib/validation";
import { rateLimit } from "@/lib/rate-limit";

/** The browser only claims a payment happened. We verify the receipt + event ourselves before anything else. */
export async function POST(req: Request) {
  if (!rateLimit(req, "confirm", 20)) return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  const p = confirmSchema.safeParse(await req.json().catch(() => null));
  if (!p.success) return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  const db = admin();
  const paymentId = p.data.paymentId.toLowerCase() as `0x${string}`;

  const { data: tx } = await db.from("transactions").select("*, fx_quotes(exchange_rate, expires_at)").eq("payment_id_hash", paymentId).maybeSingle();
  if (!tx) return NextResponse.json({ error: "Unknown payment" }, { status: 404 });
  if (tx.onchain_status === "confirmed") return NextResponse.json({ transactionId: tx.id, duplicate: true }); // idempotent

  let v;
  try { v = await verifyPayment({ txHash: p.data.txHash as `0x${string}`, paymentId }); }
  catch (e) { await audit("system", "verify_failed", "transaction", tx.id, { message: (e as Error).message }); return NextResponse.json({ error: "Payment could not be verified on-chain" }, { status: 422 }); }

  const gross = Number(v.grossAmount) / 1e6, net = Number(v.netAmount) / 1e6, fee = Number(v.feeAmount) / 1e6;
  if (Math.abs(gross - Number(tx.usdc_amount)) > 1e-6) return NextResponse.json({ error: "Amount mismatch" }, { status: 422 });

  // Quote expired after on-chain payment? Funds are already moved, so refresh the rate and log it.
  let rate = Number(tx.fx_quotes.exchange_rate);
  if (new Date(tx.fx_quotes.expires_at).getTime() <= Date.now()) {
    rate = (await createQuote(tx.currency)).rate;
    await audit("system", "quote_refreshed_after_expiry", "transaction", tx.id, { oldRate: tx.fx_quotes.exchange_rate, newRate: rate });
  }
  const { error } = await db.from("transactions").update({
    sender_wallet: v.sender, fee_amount: fee, fx_rate: rate, fiat_amount: computeFiat(net, rate),
    blockchain_tx_hash: p.data.txHash.toLowerCase(), onchain_status: "confirmed" }).eq("id", tx.id).eq("onchain_status", "pending");
  if (error) return NextResponse.json({ error: "Could not record payment" }, { status: 409 }); // e.g. tx hash already used
  await audit("system", "payment_verified", "transaction", tx.id, { block: v.blockNumber.toString() });
  await runSettlement(tx.id);
  return NextResponse.json({ transactionId: tx.id });
}
