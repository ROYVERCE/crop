import { NextResponse } from "next/server";
import { createQuote } from "@/lib/fx";
import { getPaymentChainConfig } from "@/lib/payment-chains";
import { rateLimit } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  if (!rateLimit(req, "quote", 30)) return NextResponse.json({ error: "Too many quote requests." }, { status: 429 });
  const params = new URL(req.url).searchParams;
  const currency = params.get("currency");
  const chainId = Number(params.get("chainId") || 43113);
  if (currency !== "TZS" && currency !== "KES") {
    return NextResponse.json({ error: "Unsupported destination currency." }, { status: 400 });
  }

  try {
    const chain = getPaymentChainConfig(chainId);
    const quote = await createQuote(currency, chain.symbol);
    return NextResponse.json(quote, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("CROP FX quote unavailable:", error);
    return NextResponse.json({ error: (error as Error).message || "FX quote service is unavailable." }, { status: 503 });
  }
}
