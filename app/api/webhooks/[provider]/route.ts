import { NextResponse } from "next/server";
import { admin, audit } from "@/lib/supabase/admin";
import { getPayoutProvider } from "@/lib/payout";

export async function POST(req: Request, { params }: { params: Promise<{ provider: string }> }) {
  const { provider: name } = await params;
  const raw = await req.text(); // signature is computed over the raw body
  let ev;
  try { ev = await getPayoutProvider(name).verifyWebhook(raw, Object.fromEntries(req.headers)); }
  catch { return NextResponse.json({ error: "Invalid signature" }, { status: 401 }); }

  const db = admin();
  const { error: dup } = await db.from("webhook_events").insert({ provider: name, event_id: ev.eventId });
  if (dup) return NextResponse.json({ ok: true, duplicate: true }); // unique(provider,event_id)

  const status = ev.status === "completed" ? "completed" : ev.status === "failed" ? "failed" : "pending";
  const { data: s } = await db.from("settlements").update({ status }).eq("provider", name).eq("provider_reference", ev.providerReference).select("transaction_id").maybeSingle();
  if (s) await db.from("transactions").update({ payout_status: status }).eq("id", s.transaction_id);
  await audit("webhook", "payout_status", "settlement", ev.providerReference, { status });
  return NextResponse.json({ ok: true });
}
