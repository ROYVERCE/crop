"use client";
import { useState } from "react";
import { isAddress } from "viem";
import { useAccount } from "wagmi";
import "../wallet/wallet.css";

export default function RequestPayment() {
  const { address } = useAccount();
  const [to, setTo] = useState("");
  const [amount, setAmount] = useState("");
  const [link, setLink] = useState("");
  const recipient = to || address || "";
  const valid = isAddress(recipient) && /^\d+(\.\d{1,6})?$/.test(amount) && Number(amount) > 0;
  return (
    <div className="wl"><div className="wl-card">
      <h1>Request cTZS</h1>
      <label>Your wallet address<input value={recipient} onChange={(e) => { setTo(e.target.value.trim()); setLink(""); }} placeholder="0x…" /></label>
      <label>Amount in cTZS<input value={amount} inputMode="decimal" onChange={(e) => { setAmount(e.target.value.trim()); setLink(""); }} placeholder="0" /></label>
      <button className="wl-btn" disabled={!valid} onClick={() => setLink(`${location.origin}/wallet?to=${recipient}&amount=${amount}`)}>Create payment link</button>
      {link && <><p className="wl-address">{link}</p><button className="wl-btn" onClick={() => navigator.clipboard.writeText(link)}>Copy link</button></>}
      <p className="wl-note">Fuji testnet only. Test cTZS has no real value.</p>
    </div></div>
  );
}
