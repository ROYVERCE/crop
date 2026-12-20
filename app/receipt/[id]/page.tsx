"use client";

import { use, useEffect, useState } from "react";
import { NETWORKS, type NetworkId } from "@/lib/validation";

type Tx = {
  id: string; sender_wallet: string; usdc_amount: number; fee_amount: number;
  fx_rate: number; fiat_amount: number; currency: string; blockchain_tx_hash: string;
  source_chain_id: number; token_symbol: string; onchain_status: string; payout_status: string; created_at: string;
  payment_links: { recipient_name: string; mobile_network: NetworkId };
  settlements: { provider: string } | null;
};

const explorers: Record<number, string> = {
  43113: "https://testnet.snowtrace.io/tx/",
  80002: "https://amoy.polygonscan.com/tx/",
  97: "https://testnet.bscscan.com/tx/",
};
const chainNames: Record<number, string> = {
  43113: "Avalanche Fuji",
  80002: "Polygon Amoy",
  97: "BNB Smart Chain Testnet",
};
const payoutStatus: Record<string, { title: string; detail: string }> = {
  not_started: { title: "Awaiting payout", detail: "The blockchain payment is confirmed. Payout has not started." },
  queued: { title: "Payout queued", detail: "The payout request is being prepared." },
  pending: { title: "Payout processing", detail: "The payout provider has not confirmed completion yet." },
  completed: { title: "Payout completed", detail: "The provider reported that the payout was completed." },
  failed: { title: "Payout failed", detail: "The payout failed. Contact support before attempting another payment." },
  needs_review: { title: "Needs review", detail: "The payout status is uncertain. Do not send another payment." },
};

export default function Receipt({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [tx, setTx] = useState<Tx | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let attempts = 0;

    const load = async () => {
      try {
        const response = await fetch(`/api/transactions/${id}`, { cache: "no-store" });
        const body = await response.json().catch(() => ({}));
        if (response.status === 404) { if (active) setNotFound(true); return; }
        if (!response.ok) throw new Error(body.error || "Could not load receipt.");
        if (!active) return;
        setTx(body);
        setError("");
        attempts += 1;
        if (!["completed", "failed", "needs_review"].includes(body.payout_status) && attempts < 120) {
          timer = setTimeout(load, 5000);
        }
      } catch (e) {
        if (active) setError((e as Error).message || "Receipt temporarily unavailable.");
        if (active && attempts < 120) timer = setTimeout(load, 8000);
      } finally {
        if (active) setLoading(false);
      }
    };

    load();
    return () => { active = false; if (timer) clearTimeout(timer); };
  }, [id]);

  if (notFound) return <div className="surface mx-auto max-w-2xl p-8"><h1 className="text-xl font-semibold">Receipt not found</h1><p className="mt-2 text-sm text-muted">Check the receipt link and try again.</p></div>;
  if (!tx && loading) return <div className="surface mx-auto max-w-2xl animate-pulse p-8"><div className="h-7 w-40 rounded bg-paper" /><div className="mt-5 h-28 rounded bg-paper" /></div>;
  if (!tx) return <div className="surface mx-auto max-w-2xl p-8"><h1 className="text-xl font-semibold">Receipt unavailable</h1><p className="mt-2 text-sm text-muted">{error || "Please try again."}</p></div>;

  const payout = payoutStatus[tx.payout_status] ?? { title: tx.payout_status, detail: "Check the latest provider status." };
  const networkName = chainNames[tx.source_chain_id] ?? `Chain ${tx.source_chain_id}`;
  const explorer = explorers[tx.source_chain_id];
  const rail = NETWORKS[tx.payment_links.mobile_network]?.label ?? tx.payment_links.mobile_network;

  const rows: [string, React.ReactNode][] = [
    ["Recipient", `${tx.payment_links.recipient_name} · ${rail}`],
    ["Sender wallet", tx.sender_wallet],
    ["Source network", networkName],
    ["Digital asset sent", `${tx.usdc_amount} ${tx.token_symbol}`],
    ["CROP fee", `${tx.fee_amount} ${tx.token_symbol}`],
    ["Exchange rate", `1 ${tx.token_symbol} = ${tx.fx_rate} ${tx.currency}`],
    ["Recipient amount", `${tx.fiat_amount} ${tx.currency}`],
    ["Blockchain status", tx.onchain_status],
    ["Created", new Date(tx.created_at).toLocaleString()],
  ];

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div><p className="text-xs font-semibold uppercase tracking-[0.2em] text-signal">Payment receipt</p><h1 className="mt-3 text-3xl font-semibold tracking-tight">Your payment status</h1><p className="mt-2 text-sm text-muted">Reference {tx.id}</p></div>
      <section className="rounded-3xl bg-ink p-6 text-white sm:p-8">
        <p className="text-sm text-white/65">Payout status</p>
        <h2 className="mt-2 text-2xl font-semibold">{payout.title}</h2>
        <p className="mt-2 text-sm leading-6 text-white/65">{payout.detail}</p>
        {tx.settlements?.provider === "mock" && <p className="mt-4 rounded-xl bg-amber-300/10 p-3 text-xs leading-5 text-amber-100">SIMULATED PAYOUT — no real mobile-money transfer or cash movement occurred.</p>}
      </section>
      <section className="surface p-5 sm:p-7">
        <h2 className="font-semibold">Transaction details</h2>
        <dl className="mt-3 divide-y divide-line">
          {rows.map(([label, value]) => <div key={label} className="flex flex-col gap-1 py-3 sm:flex-row sm:justify-between"><dt className="text-sm text-muted">{label}</dt><dd className="break-all text-sm font-medium sm:max-w-md sm:text-right">{value}</dd></div>)}
        </dl>
        {tx.blockchain_tx_hash && explorer && <a className="mt-5 inline-flex text-sm font-semibold text-signal underline" href={`${explorer}${tx.blockchain_tx_hash}`} target="_blank" rel="noreferrer">View source transaction ↗</a>}
      </section>
      {error && <p role="status" className="text-sm text-warn">Status refresh delayed: {error}</p>}
      <p className="text-xs leading-5 text-muted">A blockchain confirmation and a mobile-money payout are separate events. Only the payout provider's verified status can confirm recipient delivery.</p>
    </div>
  );
}
