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
  let schema = "unknown";
  if (env.supabaseUrl && env.supabaseServiceKey) {
    try {
      const client = admin();
      const linkCheck = await client.from("payment_links").select("id").limit(1);
      const chainSchemaCheck = await client.from("transactions")
        .select("source_chain_id,token_address,router_address,token_symbol").limit(1);
      database = linkCheck.error ? "error" : "connected";
      schema = chainSchemaCheck.error ? "migration_required" : "ready";
    } catch {
      database = "error";
      schema = "unknown";
    }
  }

  const payoutProvider = process.env.PAYOUT_PROVIDER || "mock";
  const fxProvider = process.env.FX_PROVIDER || "mock";
  const payoutImplemented = payoutProvider === "mock";
  const fxImplemented = fxProvider === "mock";
  const enabledChains = CROP_PAYMENT_CHAINS.filter((chain) => chain.enabled).map(({ id, name }) => ({ id, name }));
  const ready = database === "connected" && schema === "ready" && env.phoneEncryptionKey && enabledChains.length > 0;
  return NextResponse.json({
    status: ready ? "ok" : "degraded",
    database,
    schema,
    configuration: env,
    paymentNetworks: enabledChains,
    payoutProvider,
    payoutMode: payoutProvider === "mock" ? "simulated_no_money_moves" : payoutImplemented ? "simulated_no_money_moves" : "provider_adapter_not_implemented",
    fxProvider,
    fxMode: fxProvider === "mock" ? "development_rate_not_market_rate" : fxImplemented ? "development_rate_not_market_rate" : "provider_adapter_not_implemented",
    note: "This endpoint reports configuration only. It does not prove that a payout provider or cross-chain route is live.",
  }, { status: ready ? 200 : 503, headers: { "Cache-Control": "no-store" } });
}
