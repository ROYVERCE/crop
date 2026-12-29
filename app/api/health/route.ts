import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET() {
  const checks = {
    walletConnectConfigured: Boolean(process.env.NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID),
    ctzsTokenConfigured: Boolean(process.env.NEXT_PUBLIC_CTZS_ADDRESS),
    conversionContractConfigured: Boolean(process.env.NEXT_PUBLIC_CONVERSION_CONTRACT_ADDRESS),
    supabaseUrlConfigured: Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL),
    supabaseServiceRoleConfigured: Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY),
    payoutProvider: process.env.PAYOUT_PROVIDER ?? "mock",
    fxProvider: process.env.FX_PROVIDER ?? "mock",
    network: "avalanche-fuji",
  };

  const required = [checks.walletConnectConfigured, checks.ctzsTokenConfigured, checks.conversionContractConfigured];
  const ready = required.every(Boolean);
  return NextResponse.json({
    service: "CROP",
    status: ready ? "configured" : "incomplete",
    environment: "testnet",
    checks,
    limitations: [
      "This endpoint reports configuration only; it does not prove contract health or successful transactions.",
      "The current payout and FX providers are simulated unless separately replaced and verified.",
      "No real TZS backing, redemption or mobile-money payout is provided by this testnet application.",
    ],
    checkedAt: new Date().toISOString(),
  }, { status: 200, headers: { "Cache-Control": "no-store" } });
}
