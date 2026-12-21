"use client";

import { useState } from "react";
import Link from "next/link";
import { NETWORKS, type NetworkId } from "@/lib/validation";

export default function Create() {
  const [network, setNetwork] = useState<NetworkId>("mpesa_tz");
  const [error, setError] = useState("");
  const [url, setUrl] = useState("");
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const selected = NETWORKS[network];

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setBusy(true);
    const form = new FormData(event.currentTarget);
    try {
      const response = await fetch("/api/links", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          recipientName: form.get("name"),
          network,
          phone: form.get("phone"),
        }),
      });
      const body = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(body.error || "Could not create your payment link.");
      setUrl(`${window.location.origin}/pay/${body.slug}`);
    } catch (e) {
      setError((e as Error).message || "Network error. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setError("Clipboard access was blocked. Select and copy the link manually.");
    }
  }

  return (
    <div className="mx-auto grid max-w-5xl gap-8 lg:grid-cols-[1fr_.85fr] lg:items-start">
      <section className="pt-2">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-signal">Payment request</p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">Create a payment link.</h1>
        <p className="mt-4 max-w-lg text-sm leading-7 text-muted">Choose how your recipient should receive local money. CROP keeps their phone number private and shares only a secure payment link.</p>
        <div className="mt-8 space-y-4">
          <div className="flex gap-3"><span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-sm font-semibold text-signal">1</span><div><p className="text-sm font-semibold">Add recipient details</p><p className="mt-1 text-xs leading-5 text-muted">The phone number is encrypted before storage.</p></div></div>
          <div className="flex gap-3"><span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-sm font-semibold text-signal">2</span><div><p className="text-sm font-semibold">Share the payment link</p><p className="mt-1 text-xs leading-5 text-muted">The sender connects a supported wallet and reviews the quote.</p></div></div>
          <div className="flex gap-3"><span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-sm font-semibold text-signal">3</span><div><p className="text-sm font-semibold">Track the payment</p><p className="mt-1 text-xs leading-5 text-muted">Blockchain confirmation and payout status are shown separately.</p></div></div>
        </div>
      </section>

      <section className="surface p-5 sm:p-7">
        {url ? (
          <div className="space-y-5">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-xl text-signal">✓</div>
            <div><h2 className="text-xl font-semibold">Payment link created</h2><p className="mt-2 text-sm leading-6 text-muted">Share this link with the sender. Your phone number is not included in the URL.</p></div>
            <label className="block text-xs font-medium text-muted">Your private payment link<input readOnly value={url} className="field mt-2" onFocus={(e) => e.target.select()} /></label>
            <button className="btn w-full" onClick={copyLink}>{copied ? "Copied" : "Copy payment link"}</button>
            <button className="w-full py-2 text-sm font-medium text-muted hover:text-ink" onClick={() => { setUrl(""); setError(""); }}>Create another link</button>
          </div>
        ) : (
          <form onSubmit={submit} className="space-y-5">
            <div><h2 className="text-lg font-semibold">Recipient details</h2><p className="mt-1 text-xs text-muted">Fields marked below are required.</p></div>
            <label className="block text-sm font-medium">Recipient name<input name="name" required maxLength={120} placeholder="Full name" className="field mt-2" /></label>
            <label className="block text-sm font-medium">How should they receive money?
              <select value={network} onChange={(e) => setNetwork(e.target.value as NetworkId)} className="field mt-2">
                {Object.entries(NETWORKS).map(([id, value]) => <option key={id} value={id}>{value.label}</option>)}
              </select>
            </label>
            <div className="flex items-center justify-between rounded-xl bg-paper px-4 py-3 text-xs"><span className="text-muted">Destination</span><span className="font-semibold">{selected.country} · {selected.currency}</span></div>
            <label className="block text-sm font-medium">Mobile-money phone number<input name="phone" required inputMode="tel" autoComplete="tel" placeholder={selected.prefix === "255" ? "+255 7XX XXX XXX" : "+254 7XX XXX XXX"} className="field mt-2" /></label>
            <p className="text-xs leading-5 text-muted">HaloPesa and other mobile-money payouts are currently test-mode destinations. A real payout requires a contracted provider.</p>
            {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-bad">{error}</p>}
            <button disabled={busy} className="btn w-full">{busy ? "Creating secure link…" : "Create payment link"}</button>
          </form>
        )}
      </section>
      <div className="lg:col-span-2"><Link href="/" className="text-sm font-medium text-muted hover:text-ink">← Back to CROP</Link></div>
    </div>
  );
}
