"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useAccount } from "wagmi";
import { getSupabaseBrowserClient } from "../../auth-client";
import PayCard from "../pay-card";

export default function RequestPayment() {
  const { address } = useAccount();
  const [p, setP] = useState<{ handle?: string; wallet_address?: string } | null>(null);
  const [amount, setAmount] = useState(""); const [link, setLink] = useState("");
  useEffect(() => { (async () => { try {
    const t = (await getSupabaseBrowserClient().auth.getSession()).data.session?.access_token; if (!t) return;
    const r = await fetch("/api/profile", { headers: { Authorization: "Bearer " + t } }); if (r.ok) setP((await r.json()).profile);
  } catch {} })(); }, []);
  const to = (p?.handle && p.wallet_address) || address || p?.wallet_address;
  const username = p?.wallet_address ? p.handle : undefined;
  const valid = !!to && /^\d+(\.\d{1,6})?$/.test(amount) && Number(amount) > 0;
  function create() { setLink(`${location.origin}/wallet?${new URLSearchParams({ to: to!, amount, ...(username ? { name: username } : {}) })}`); }
  return <div className={link ? "req req-done" : "req"}><section>
    {link ? <>
      <PayCard username={username} address={to!} qrValue={link} link={link} amount={amount} />
      <button type="button" onClick={() => setLink("")}>New request</button>
    </> : <>
      <h1>Request money</h1>
      <label className="req-amount"><input autoFocus inputMode="decimal" placeholder="0" aria-label="Amount in cTZS" value={amount} onChange={e => setAmount(e.target.value.replace(/[^\d.]/g, ""))} /><span>cTZS</span></label>
      <div className="req-chips">{[1000, 5000, 10000, 50000].map(n => <button type="button" key={n} onClick={() => setAmount(String(n))}>{n.toLocaleString()}</button>)}</div>
      {!to && <p>Connect your wallet or <Link href="/wallet/profile">create your username</Link>.</p>}
      <button type="button" className="req-go" disabled={!valid} onClick={create}>Create request</button>
    </>}
  </section></div>;
}
