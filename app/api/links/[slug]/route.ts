import { NextResponse } from "next/server";
import { admin } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

export async function GET(_: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!/^[a-f0-9]{16}$/.test(slug)) return NextResponse.json({ error: "Payment link not found." }, { status: 404 });

  try {
    const { data, error } = await admin().from("public_payment_links")
      .select("slug,recipient_name,mobile_network,country,currency")
      .eq("slug", slug).maybeSingle();
    if (error) return NextResponse.json({ error: "Could not load payment link." }, { status: 503 });
    return data
      ? NextResponse.json(data, { headers: { "Cache-Control": "no-store" } })
      : NextResponse.json({ error: "Payment link not found or disabled." }, { status: 404 });
  } catch {
    return NextResponse.json({ error: "Payment-link service is unavailable." }, { status: 503 });
  }
}
