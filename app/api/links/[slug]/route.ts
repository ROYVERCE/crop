import { NextResponse } from "next/server";
import { admin } from "@/lib/supabase/admin";
export async function GET(_: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const { data } = await admin().from("public_payment_links").select("*").eq("slug", slug).maybeSingle();
  return data ? NextResponse.json(data) : NextResponse.json({ error: "Not found" }, { status: 404 });
}
