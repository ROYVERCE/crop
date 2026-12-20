import { NextResponse } from "next/server";
import { admin, audit } from "@/lib/supabase/admin";
import { getPayoutProvider } from "@/lib/payout";

export const runtime = "nodejs";

export async function POST(req: Request, { params }: { params: Promise<{ provider: string }> }) {
  const { provider: name } = await params;
  const raw = await req.text();
  let event;
  try {
    event = await getPayoutProvider(name).verifyWebhook(raw, Object.fromEntries(req.headers));
  } catch {
    return NextResponse.json({ error: "Invalid webhook signature." }, { status: 401 });
  }

  const db = admin();
  // Do not consume an event until its payout reference is known. Providers can retry unknown references.
  const { data: settlement, error: lookupError } = await db.from("settlements")
    .select("id,transaction_id")
    .eq("provider", name).eq("provider_reference", event.providerReference).maybeSingle();
  if (lookupError) return NextResponse.json({ error: "Could not look up payout reference." }, { status: 503 });
  if (!settlement) return NextResponse.json({ error: "Unknown payout reference. Retry delivery later." }, { status: 404 });

  const status = event.status === "completed" ? "completed" : event.status === "failed" ? "failed" : "pending";
  const { error: settlementError } = await db.from("settlements")
    .update({ status }).eq("id", settlement.id);
  if (settlementError) return NextResponse.json({ error: "Could not update payout status." }, { status: 503 });

  const { error: txError } = await db.from("transactions")
    .update({ payout_status: status }).eq("id", settlement.transaction_id);
  if (txError) return NextResponse.json({ error: "Payout updated but transaction status needs reconciliation." }, { status: 503 });

  const { error: eventError } = await db.from("webhook_events")
    .insert({ provider: name, event_id: event.eventId });
  if (eventError && eventError.code !== "23505") {
    return NextResponse.json({ error: "Payout status updated, but webhook audit persistence failed." }, { status: 503 });
  }

  await audit("webhook", "payout_status", "settlement", event.providerReference, { status, eventId: event.eventId });
  return NextResponse.json({ ok: true, duplicate: eventError?.code === "23505" });
}
