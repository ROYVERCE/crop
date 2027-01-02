"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import QRCode from "qrcode";

type Props = { username?: string; address: string; qrValue: string; link: string; amount?: string };

export default function PayCard({ username, address, qrValue, link, amount }: Props) {
  const [qr, setQr] = useState(""); const [done, setDone] = useState("");
  useEffect(() => {
    // Error correction "H" keeps the code readable with the coin icon over its centre.
    QRCode.toDataURL(qrValue, { errorCorrectionLevel: "H", width: 520, margin: 1 }).then(setQr).catch(() => setQr(""));
  }, [qrValue]);
  async function copy(key: string, value: string) {
    try { await navigator.clipboard.writeText(value); setDone(key); } catch { setDone("failed"); }
  }
  async function share() {
    if (!navigator.share) return copy("share", link);
    try { await navigator.share({ title: "Pay me on CROP", url: link }); } catch { /* user closed the share sheet */ }
  }
  const short = address.slice(0, 6) + "…" + address.slice(-4);
  return <div className="pc">
    <div className="pc-card">
      {amount && <strong className="pc-amount">{Number(amount).toLocaleString()} cTZS</strong>}
      {username ? <h2>@{username}</h2> : <Link href="/wallet/profile" className="pc-claim">Create your username</Link>}
      <button type="button" className="pc-address" onClick={() => copy("address", address)}>{done === "address" ? "Copied ✓" : short + "  ⧉"}</button>
      <div className="pc-qr">{qr && <><img src={qr} alt="Payment QR code" /><img className="pc-coin" src="/ctzs-coin.svg" alt="" /></>}</div>
      <small>{amount ? "Scan to pay this request" : "Scan to send cTZS or USDC on Avalanche Fuji"}</small>
    </div>
    <div className="pc-actions">
      <button type="button" className="primary" onClick={share}><i>⤴</i>{done === "share" ? "Link copied" : "Share link"}</button>
      <button type="button" disabled={!username} onClick={() => copy("user", "@" + username)}><i>@</i>{done === "user" ? "Copied ✓" : "Username"}</button>
      <button type="button" onClick={() => copy("address", address)}><i>▤</i>{done === "address" ? "Copied ✓" : "Address"}</button>
    </div>
    <div className="pc-link"><div><small>PAYMENT LINK</small><span>{link.replace(/^https?:\/\//, "")}</span></div>
      <button type="button" onClick={() => copy("link", link)}>{done === "link" ? "Copied" : "Copy"}</button></div>
    {done === "failed" && <p role="alert">Copy is blocked by this browser. Press and hold the text to copy it.</p>}
  </div>;
}
