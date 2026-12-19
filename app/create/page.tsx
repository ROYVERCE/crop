"use client";
import { useState } from "react";
import { NETWORKS, type NetworkId } from "@/lib/validation";
export default function Create() {
  const [network, setNetwork] = useState<NetworkId>("mpesa_tz");
  const [err, setErr] = useState(""); const [url, setUrl] = useState(""); const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setErr(""); setBusy(true);
    const f = new FormData(e.currentTarget);
    const r = await fetch("/api/links", { method: "POST", headers: { "content-type": "application/json" },
      body: JSON.stringify({ recipientName: f.get("name"), network, phone: f.get("phone") }) });
    const j = await r.json(); setBusy(false);
    if (!r.ok) return setErr(j.error); setUrl(`${location.origin}/pay/${j.slug}`);
  }
  const n = NETWORKS[network];
  return <div className="max-w-md space-y-6">
    <h1 className="text-2xl font-semibold">Create a payment link</h1>
    {url ? <div className="space-y-3"><p className="text-sm">Share this link. It contains no personal information.</p>
      <input readOnly value={url} className="field" onFocus={(e) => e.target.select()} />
      <button className="btn" onClick={() => navigator.clipboard.writeText(url)}>Copy link</button></div> :
    <form onSubmit={submit} className="space-y-4">
      <label className="block text-sm">Recipient name<input name="name" required maxLength={120} className="field mt-1" /></label>
      <label className="block text-sm">Mobile-money network<select value={network} onChange={(e) => setNetwork(e.target.value as NetworkId)} className="field mt-1">
        {Object.entries(NETWORKS).map(([id, v]) => <option key={id} value={id}>{v.label}</option>)}</select></label>
      <div className="flex gap-4 text-sm text-muted"><span>Country: {n.country}</span><span>Receives: {n.currency}</span></div>
      <label className="block text-sm">Phone number<input name="phone" required placeholder={`+${n.prefix}…`} className="field mt-1" /></label>
      {err && <p role="alert" className="text-sm text-bad">{err}</p>}
      <button disabled={busy} className="btn">{busy ? "Creating…" : "Create link"}</button>
    </form>}
  </div>;
}
