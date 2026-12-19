import { randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import { admin, audit } from "@/lib/supabase/admin";
import { encryptPhone } from "@/lib/crypto";
import { createLinkSchema, NETWORKS } from "@/lib/validation";
import { rateLimit } from "@/lib/rate-limit";

export async function POST(req: Request) {
  if (!rateLimit(req, "links", 10)) return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  const parsed = createLinkSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
  const { recipientName, network, phone } = parsed.data, n = NETWORKS[network];
  const slug = randomBytes(8).toString("hex"); // 16 chars, no personal data
  const { error } = await admin().from("payment_links").insert({
    slug, recipient_name: recipientName, encrypted_phone_number: encryptPhone(phone.replace("+", "")),
    mobile_network: network, country: n.country, currency: n.currency });
  if (error) return NextResponse.json({ error: "Could not create link" }, { status: 500 });
  await audit("anonymous", "link_created", "payment_link", slug);
  return NextResponse.json({ slug });
}
