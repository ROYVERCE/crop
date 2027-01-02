"use client";
import { useEffect, useState } from "react";
import { getSupabaseBrowserClient } from "../../auth-client";

export default function Refer() {
  const [data, setData] = useState<{ code: string; invited: number } | null>(null);
  const [message, setMessage] = useState("");
  useEffect(() => { (async () => { try {
    const t = (await getSupabaseBrowserClient().auth.getSession()).data.session?.access_token;
    const r = await fetch("/api/referrals", { headers: { Authorization: "Bearer " + t } });
    const d = await r.json(); if (r.ok) setData(d); else setMessage(d.error);
  } catch { setMessage("Referrals are not available yet."); } })(); }, []);
  const link = data ? `${location.origin}/signin?mode=signup&ref=${data.code}` : "";
  async function share() {
    try {
      if (navigator.share) await navigator.share({ title: "Join me on CROP", text: "Try the CROP test wallet.", url: link });
      else { await navigator.clipboard.writeText(link); setMessage("Invite link copied."); }
    } catch { /* share sheet closed */ }
  }
  return <div className="req"><section>
    <h1>Refer a friend</h1>
    <p>Invite a friend to try CROP. Test app only: there are no cash or token rewards.</p>
    {data && <>
      <strong className="pc-amount">{data.invited}</strong><small>friends joined with your link</small>
      <div className="pc-link"><div><small>YOUR INVITE LINK</small><span>{link.replace(/^https?:\/\//, "")}</span></div>
        <button type="button" onClick={async () => { try { await navigator.clipboard.writeText(link); setMessage("Invite link copied."); } catch { setMessage("Press and hold the link to copy it."); } }}>Copy</button></div>
      <button type="button" className="req-go" onClick={share}>Share invite</button>
    </>}
    {message && <p role="status">{message}</p>}
  </section></div>;
}
