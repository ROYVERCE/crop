import { NextResponse } from "next/server";
import { admin } from "@/lib/supabase/admin";
import { z } from "zod";
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!z.string().uuid().safeParse(id).success) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const { data } = await admin().from("transactions")
    .select("id,sender_wallet,usdc_amount,fee_amount,fx_rate,fiat_amount,currency,blockchain_tx_hash,onchain_status,payout_status,created_at,payment_links(recipient_name,mobile_network,country),settlements(provider)")
    .eq("id", id).maybeSingle();
  return data ? NextResponse.json(data) : NextResponse.json({ error: "Not found" }, { status: 404 });
}
