import { randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import { admin, audit } from "@/lib/supabase/admin";
import { encryptPhone } from "@/lib/crypto";
import { createLinkSchema, NETWORKS } from "@/lib/validation";
import { rateLimit } from "@/lib/rate-limit";

export const runtime = "nodejs";

export async function POST(req: Request) {
  if (!rateLimit(req, "links", 10)) {
    return NextResponse.json({ error: "Too many requests. Please wait before creating another link." }, { status: 429 });
  }

  const parsed = createLinkSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid recipient details." }, { status: 400 });
  }

  const { recipientName, network, phone } = parsed.data;
  const destination = NETWORKS[network];

  let encryptedPhone: string;
  try {
    encryptedPhone = encryptPhone(phone.replace("+", ""));
  } catch (error) {
    console.error("CROP phone encryption is not configured:", error);
    return NextResponse.json({ error: "Payment-link service is not fully configured. Please contact the operator." }, { status: 503 });
  }

  const slug = randomBytes(8).toString("hex");
  try {
    const { error } = await admin().from("payment_links").insert({
      slug,
      recipient_name: recipientName,
      encrypted_phone_number: encryptedPhone,
      mobile_network: network,
      country: destination.country,
      currency: destination.currency,
    });
    if (error) {
      console.error("CROP payment link insert failed:", error.message);
      return NextResponse.json({ error: "Could not save the payment link. Check that the latest Supabase migrations have been applied." }, { status: 503 });
    }
  } catch (error) {
    console.error("CROP payment link service unavailable:", error);
    return NextResponse.json({ error: "Payment-link service is unavailable. Check Supabase configuration." }, { status: 503 });
  }

  await audit("anonymous", "link_created", "payment_link", slug);
  return NextResponse.json({ slug }, { headers: { "Cache-Control": "no-store" } });
}
