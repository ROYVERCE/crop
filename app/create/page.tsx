"use client";
import { useState } from "react";
import { isAddress } from "viem";
import { useAccount } from "wagmi";
import { useSite } from "../site";
import "../wallet/wallet.css";

export default function RequestPayment() {
  const { address } = useAccount();
  const { language } = useSite();
  const sw = language === "sw";
  const [to, setTo] = useState("");
  const [amount, setAmount] = useState("");
  const [link, setLink] = useState("");
  const recipient = to || address || "";
  const valid = isAddress(recipient) && /^\d+(\.\d{1,6})?$/.test(amount) && Number(amount) > 0;
  return <div className="wl"><div className="wl-card">
    <div><span className="eyebrow">CROP / {sw ? "OMBI LA MALIPO" : "PAYMENT REQUEST"}</span><h1>{sw ? "Tengeneza ombi" : "Create a request"}</h1></div>
    <p className="wl-note">{sw ? "Tengeneza kiungo cha majaribio kinachofungua pochi na kujaza anwani na kiasi." : "Create a test link that opens the wallet with the recipient and amount pre-filled."}</p>
    <label>{sw ? "Anwani ya pochi yako" : "Your wallet address"}<input value={recipient} onChange={(e) => { setTo(e.target.value.trim()); setLink(""); }} placeholder="0x…"/></label>
    <label>{sw ? "Kiasi cha cTZS" : "Amount in cTZS"}<input value={amount} inputMode="decimal" onChange={(e) => { setAmount(e.target.value.trim()); setLink(""); }} placeholder="0"/></label>
    {recipient && !isAddress(recipient) && <p className="wl-note">{sw ? "Anwani si sahihi." : "Enter a valid wallet address."}</p>}
    <button className="wl-btn" disabled={!valid} onClick={() => setLink(`${location.origin}/wallet?to=${encodeURIComponent(recipient)}&amount=${encodeURIComponent(amount)}`)}>{sw ? "Tengeneza kiungo" : "Create payment link"}</button>
    {link && <><p className="wl-address">{link}</p><button className="wl-btn" onClick={() => navigator.clipboard.writeText(link)}>{sw ? "Nakili kiungo" : "Copy link"}</button></>}
    <p className="wl-note">{sw ? "Fuji testnet pekee. cTZS ya majaribio haina thamani ya fedha." : "Fuji testnet only. Test cTZS has no monetary value."}</p>
  </div></div>;
}
