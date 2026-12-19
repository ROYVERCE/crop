import { NextResponse } from "next/server";
import { admin } from "@/lib/supabase/admin";
import { CROP_PAYMENT_CHAINS } from "@/lib/payment-chains";

export const dynamic = "force-dynamic";

export async function GET() {
  const env = {
    supabaseUrl: Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL),
    supabaseServiceKey: Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY),
    phoneEncryptionKey: Boolean(process.env.PHONE_ENCRYPTION_KEY),
    walletConnectProjectId: Boolean(process.env.NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID),
  };

  let database = "not_configured";
  if (env.supabaseUrl && env.supabaseServiceKey) {
    try {
      const { error } = await admin().from("payment_links").select("id").limit(1);
      database = error ? "error" : "connected";
    } catch {
      database = "error";
    }
  }

  const payoutProvider = process.env.PAYOUT_PROVIDER || "mock";
  const fxProvider = process.env.FX_PROVIDER || "mock";
  const payoutImplemented = payoutProvider === "mock";
  const fxImplemented = fxProvider === "mock";
  const enabledChains = CROP_PAYMENT_CHAINS.filter((chain) => chain.enabled).map(({ id, name }) => ({ id, name }));
  const ready = database === "connected" && env.phoneEncryptionKey && enabledChains.length > 0;
  return NextResponse.json({
    status: ready ? "ok" : "degraded",
    database,
    configuration: env,
    paymentNetworks: enabledChains,
    payoutProvider,
    payoutMode: payoutProvider === "mock" ? "simulated_no_money_moves" : payoutImplemented ? "simulated_no_money_moves" : "provider_adapter_not_implemented",
    fxProvider,
    fxMode: fxProvider === "mock" ? "development_rate_not_market_rate" : fxImplemented ? "development_rate_not_market_rate" : "provider_adapter_not_implemented",
    note: "This endpoint reports configuration only. It does not prove that a payout provider or cross-chain route is live.",
  }, { status: ready ? 200 : 503, headers: { "Cache-Control": "no-store" } });
}
