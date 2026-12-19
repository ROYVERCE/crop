import { randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import { admin } from "@/lib/supabase/admin";
import { createQuote } from "@/lib/fx";
import { prepareSchema } from "@/lib/validation";
import { rateLimit } from "@/lib/rate-limit";

/** Creates a pending transaction + bound FX quote and returns the paymentId the sender must use on-chain. */
export async function POST(req: Request) {
  if (!rateLimit(req, "prepare", 20)) return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  const p = prepareSchema.safeParse(await req.json().catch(() => null));
  if (!p.success) return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  const db = admin();
  const { data: link } = await db.from("payment_links").select("id,currency").eq("slug", p.data.slug).eq("status", "active").maybeSingle();
  if (!link) return NextResponse.json({ error: "Link not found" }, { status: 404 });

  const q = await createQuote(link.currency);
  const { data: quote } = await db.from("fx_quotes").insert({ target_currency: q.targetCurrency, exchange_rate: q.rate, provider: q.isMock ? "mock" : q.provider, expires_at: q.expiresAt }).select("id").single();
  const paymentId = ("0x" + randomBytes(32).toString("hex")) as `0x${string}`;
  const { data: tx, error } = await db.from("transactions").insert({
    payment_id_hash: paymentId, link_id: link.id, quote_id: quote!.id, sender_wallet: "pending", usdc_amount: p.data.usdcAmount,
    currency: link.currency, fx_rate: q.rate }).select("id").single();
  if (error) return NextResponse.json({ error: "Could not prepare payment" }, { status: 500 });
  return NextResponse.json({ paymentId, transactionId: tx!.id, quote: q });
}
