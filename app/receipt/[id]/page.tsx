"use client";
import { use, useEffect, useState } from "react";
import { EXPLORER } from "@/lib/config";
import { NETWORKS, type NetworkId } from "@/lib/validation";

type Tx = { id: string; sender_wallet: string; usdc_amount: number; fee_amount: number; fx_rate: number; fiat_amount: number; currency: string;
  blockchain_tx_hash: string; onchain_status: string; payout_status: string; created_at: string;
  payment_links: { recipient_name: string; mobile_network: NetworkId }; settlements: { provider: string } | null };
const payoutText: Record<string, [string, string]> = {
  completed: ["Paid out", "text-signal"], pending: ["Payout in progress", "text-warn"], queued: ["Payout queued", "text-warn"],
  not_started: ["Waiting for confirmation", "text-warn"], failed: ["Payout failed", "text-bad"], needs_review: ["Under manual review", "text-bad"] };

export default function Receipt({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params); const [tx, setTx] = useState<Tx | null>(null); const [nf, setNf] = useState(false);
  useEffect(() => {
    let stop = false;
    const load = async () => { const r = await fetch(`/api/transactions/${id}`); if (r.status === 404) return setNf(true); const j: Tx = await r.json(); if (!stop) setTx(j);
      if (!["completed", "failed", "needs_review"].includes(j.payout_status) && !stop) setTimeout(load, 5000); };
    load(); return () => { stop = true; };
  }, [id]);
  if (nf) return <p>Receipt not found.</p>; if (!tx) return <p className="text-muted">Loading…</p>;
  const [ptxt, pcls] = payoutText[tx.payout_status] ?? [tx.payout_status, ""];
  const rows: [string, React.ReactNode][] = [
    ["Transaction ID", tx.id], ["Recipient", `${tx.payment_links.recipient_name} (${NETWORKS[tx.payment_links.mobile_network].label})`],
    ["Sender", tx.sender_wallet], ["USDC sent", `${tx.usdc_amount} USDC`], ["Platform fee", `${tx.fee_amount} USDC`],
    ["Exchange rate", `1 USDC = ${tx.fx_rate} ${tx.currency}`], ["Local amount", `${tx.fiat_amount} ${tx.currency}`],
    ["Avalanche transaction", <a key="h" className="text-signal underline break-all" href={`${EXPLORER}/tx/${tx.blockchain_tx_hash}`} target="_blank" rel="noreferrer">{tx.blockchain_tx_hash}</a>],
    ["Blockchain", tx.onchain_status === "confirmed" ? "Confirmed" : tx.onchain_status],
    ["Payout", <span key="p" className={pcls}>{ptxt}{tx.settlements?.provider === "mock" ? " (simulated, no real money moved)" : ""}</span>]];
  return <div className="max-w-2xl space-y-4"><h1 className="text-2xl font-semibold">Receipt</h1>
    <dl className="divide-y divide-line border-y border-line text-sm">{rows.map(([k, v]) => <div key={k} className="flex flex-col gap-1 py-3 sm:flex-row sm:justify-between"><dt className="text-muted">{k}</dt><dd className="break-all sm:max-w-md sm:text-right">{v}</dd></div>)}</dl></div>;
}
