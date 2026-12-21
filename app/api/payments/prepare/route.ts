import { randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import { admin } from "@/lib/supabase/admin";
import { createQuote } from "@/lib/fx";
import { prepareSchema } from "@/lib/validation";
import { getPaymentChainConfig } from "@/lib/payment-chains";
import { inspectPaymentChain } from "@/lib/chain/health";
import { rateLimit } from "@/lib/rate-limit";

export const runtime = "nodejs";

export async function POST(req: Request) {
  if (!rateLimit(req, "prepare", 20)) return NextResponse.json({ error: "Too many requests. Try again shortly." }, { status: 429 });

  const parsed = prepareSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid input" }, { status: 400 });
  const input = parsed.data;

  const chainHealth = await inspectPaymentChain(input.chainId);
  if (chainHealth.status !== "ready") {
    return NextResponse.json({ error: chainHealth.detail, networkStatus: chainHealth.status }, { status: 503 });
  }

  let chain;
  try {
    chain = getPaymentChainConfig(input.chainId);
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 409 });
  }

  let db;
  try {
    db = admin();
  } catch (error) {
    console.error("CROP Supabase configuration error:", error);
    return NextResponse.json({ error: "Backend database is not configured. Check the Supabase environment variables." }, { status: 503 });
  }
  const { data: link, error: linkError } = await db.from("payment_links")
    .select("id,currency").eq("slug", input.slug).eq("status", "active").maybeSingle();
  if (linkError) return NextResponse.json({ error: "Payment service could not read the payment link." }, { status: 503 });
  if (!link) return NextResponse.json({ error: "Payment link not found or disabled." }, { status: 404 });

  let quote;
  try {
    quote = await createQuote(link.currency, chain.symbol);
  } catch {
    return NextResponse.json({ error: "FX quotation is temporarily unavailable. No payment was created." }, { status: 503 });
  }

  const { data: savedQuote, error: quoteError } = await db.from("fx_quotes").insert({
    source_currency: quote.sourceCurrency,
    target_currency: quote.targetCurrency,
    exchange_rate: quote.rate,
    provider: quote.isMock ? "mock" : quote.provider,
    expires_at: quote.expiresAt,
  }).select("id").single();
  if (quoteError || !savedQuote) {
    return NextResponse.json({ error: "Could not save the exchange-rate quote." }, { status: 503 });
  }

  const paymentId = ("0x" + randomBytes(32).toString("hex")) as `0x${string}`;
  const { data: tx, error: txError } = await db.from("transactions").insert({
    payment_id_hash: paymentId,
    link_id: link.id,
    quote_id: savedQuote.id,
    sender_wallet: input.senderWallet.toLowerCase(),
    usdc_amount: input.amount,
    currency: link.currency,
    fx_rate: quote.rate,
    source_chain_id: chain.id,
    token_address: chain.tokenAddress,
    router_address: chain.routerAddress,
    token_symbol: chain.symbol,
  }).select("id").single();

  if (txError || !tx) {
    return NextResponse.json({ error: "Could not prepare the payment. Please try again." }, { status: 503 });
  }

  return NextResponse.json({
    paymentId,
    transactionId: tx.id,
    quote,
    chain: { id: chain.id, name: chain.name, tokenAddress: chain.tokenAddress, routerAddress: chain.routerAddress, symbol: chain.symbol },
  }, { headers: { "Cache-Control": "no-store" } });
}
