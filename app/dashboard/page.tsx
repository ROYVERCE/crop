"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

type Health = {
  status: string;
  database: string;
  schema: string;
  configuration: Record<string, boolean>;
  paymentNetworks: { id: number; name: string }[];
  chainChecks: { id: number; name: string; status: string; detail: string }[];
  payoutProvider: string;
  payoutMode: string;
  fxProvider: string;
  fxMode: string;
  note: string;
};

export default function Dashboard() {
  const [health, setHealth] = useState<Health | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  async function refresh() {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/health", { cache: "no-store" });
      const body = await response.json();
      setHealth(body);
      if (!response.ok && response.status !== 503) throw new Error("Could not read system status.");
    } catch (e) {
      setError((e as Error).message || "System status unavailable.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { refresh(); }, []);

  const checks = health ? [
    ["Database", health.database, health.database === "connected"],
    ["Database migrations", health.schema, health.schema === "ready"],
    ["FX provider", health.fxProvider, health.fxMode === "live"],
    ["Payout provider", health.payoutProvider, health.payoutMode === "live"],
    ["WalletConnect ID", health.configuration.walletConnectProjectId ? "Configured" : "Missing", health.configuration.walletConnectProjectId],
    ["Phone encryption key", health.configuration.phoneEncryptionKey ? "Configured" : "Missing", health.configuration.phoneEncryptionKey],
  ] as [string, string, boolean][] : [];

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div><p className="text-xs font-semibold uppercase tracking-[0.2em] text-signal">Operations preview</p><h1 className="mt-3 text-3xl font-semibold tracking-tight">CROP system status</h1><p className="mt-2 text-sm text-muted">A live configuration check for the connected backend and test networks.</p></div>
        <button className="rounded-xl border border-line bg-white px-4 py-2.5 text-sm font-semibold hover:bg-paper" onClick={refresh} disabled={loading}>{loading ? "Checking…" : "Refresh status"}</button>
      </div>

      {error && <div role="alert" className="rounded-2xl bg-red-50 p-4 text-sm text-bad">{error}</div>}
      <section className="grid gap-4 sm:grid-cols-3">
        <article className="surface p-5"><p className="text-xs text-muted">Overall backend</p><p className="mt-3 text-2xl font-semibold">{loading ? "Checking…" : health?.status === "ok" ? "Development ready" : "Needs setup"}</p><p className="mt-2 text-xs text-muted">Configuration check only. Mock providers do not move real money.</p></article>
        <article className="surface p-5"><p className="text-xs text-muted">Payment networks</p><p className="mt-3 text-2xl font-semibold">{health?.paymentNetworks.length ?? "—"}</p><p className="mt-2 text-xs text-muted">Networks whose RPC, router and token have passed live checks.</p></article>
        <article className="surface p-5"><p className="text-xs text-muted">Payout mode</p><p className="mt-3 text-2xl font-semibold">{health?.payoutProvider ?? "—"}</p><p className="mt-2 text-xs text-muted">{health?.payoutMode === "simulated_no_money_moves" ? "Simulated — no money moves" : health?.payoutMode === "provider_adapter_not_implemented" ? "Provider adapter not implemented" : "Live provider status"}</p></article>
      </section>

      <section className="surface p-5 sm:p-7">
        <div className="flex items-center justify-between border-b border-line pb-4"><h2 className="font-semibold">Backend checks</h2><span className="text-xs text-muted">Never exposes secrets</span></div>
        <div className="divide-y divide-line">
          {checks.map(([label, value, ok]) => <div key={label} className="flex items-center justify-between gap-4 py-4"><span className="text-sm font-medium">{label}</span><span className={ok ? "text-xs font-medium text-signal" : "text-xs font-medium text-warn"}>{value}</span></div>)}
        </div>
      </section>

      <section className="surface p-5 sm:p-7">
        <h2 className="font-semibold">EVM network configuration</h2>
        <div className="mt-3 divide-y divide-line">
          {health?.chainChecks.map((chain) => <div key={chain.id} className="flex flex-col gap-1 py-3 sm:flex-row sm:items-center sm:justify-between">
            <div><p className="text-sm font-medium">{chain.name}</p><p className="mt-1 text-xs text-muted">{chain.detail}</p></div>
            <span className={chain.status === "ready" ? "text-xs font-semibold text-signal" : "text-xs font-semibold text-warn"}>{chain.status.replaceAll("_", " ")}</span>
          </div>)}
        </div>
      </section>
      <p className="max-w-3xl text-xs leading-5 text-muted">{health?.note || "Status checks are loading."} A configured payout provider is not proof of a working merchant account or successful payout. Confirm this with a provider sandbox transaction.</p>
      <Link href="/create" className="btn">Create a test payment link</Link>
    </div>
  );
}
