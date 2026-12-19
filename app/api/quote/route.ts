import { NextResponse } from "next/server";
import { createQuote } from "@/lib/fx";
export async function GET(req: Request) {
  const c = new URL(req.url).searchParams.get("currency");
  if (c !== "TZS" && c !== "KES") return NextResponse.json({ error: "Unsupported currency" }, { status: 400 });
  return NextResponse.json(await createQuote(c));
}
