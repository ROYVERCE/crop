import { NextResponse } from "next/server";
import { createQuote } from "@/lib/fx";
import { rateLimit } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  if (!rateLimit(req, "quote", 30)) return NextResponse.json({ error: "Too many quote requests." }, { status: 429 });
  const currency = new URL(req.url).searchParams.get("currency");
  if (currency !== "TZS" && currency !== "KES") {
    return NextResponse.json({ error: "Unsupported destination currency." }, { status: 400 });
  }

  try {
    const quote = await createQuote(currency);
    return NextResponse.json(quote, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("CROP FX quote unavailable:", error);
    return NextResponse.json({ error: "FX quote service is unavailable. No payment has been created." }, { status: 503 });
  }
}
