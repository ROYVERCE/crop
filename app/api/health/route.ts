import { NextResponse } from "next/server";
import { admin } from "@/lib/supabase/admin";
import { CROP_PAYMENT_CHAINS } from "@/lib/payment-chains";
import { inspectPaymentChain } from "@/lib/chain/health";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET() {
  const env = {
    supabaseUrl: Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL),
    supabaseServiceKey: Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY),
    phoneEncryptionKey: /^[0-9a-fA-F]{64}$/.test(process.env.PHONE_ENCRYPTION_KEY || ""),
    walletConnectProjectId: /^[0-9a-f]{32}$/i.test(process.env.NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID || ""),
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

  const chainChecks = await Promise.all(CROP_PAYMENT_CHAINS.map((chain) => inspectPaymentChain(chain.id)));
  const paymentNetworks = chainChecks.filter((chain) => chain.status === "ready").map(({ id, name }) => ({ id, name }));
  const payoutProvider = process.env.PAYOUT_PROVIDER || "mock";
  const fxProvider = process.env.FX_PROVIDER || "mock";
  const ready = database === "connected" && schema === "ready" && env.phoneEncryptionKey && paymentNetworks.length > 0;

  return NextResponse.json({
    status: ready ? "ok" : "degraded",
    database,
    schema,
    configuration: env,
    chainChecks,
    paymentNetworks,
    payoutProvider,
    payoutMode: payoutProvider === "mock" ? "simulated_no_money_moves" : "provider_adapter_not_implemented",
    fxProvider,
    fxMode: fxProvider === "mock" ? "development_rate_not_market_rate" : "provider_adapter_not_implemented",
    note: "RPC/router checks verify testnet configuration only. They do not prove a live FX source, payout provider, bridge route or real-money corridor.",
  }, { status: ready ? 200 : 503, headers: { "Cache-Control": "no-store" } });
}
