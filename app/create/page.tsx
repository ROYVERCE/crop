"use client";
import { useState } from "react";
import { isAddress } from "viem";
import { useAccount } from "wagmi";
import "../wallet/wallet.css";
import { useSite } from "../site";

export default function RequestPayment() {
  const { t } = useSite();
  const { address } = useAccount();
  const [to, setTo] = useState("");
  const [amount, setAmount] = useState("");
  const [link, setLink] = useState("");
  const recipient = to || address || "";
  const valid = isAddress(recipient) && /^\d+(\.\d{1,6})?$/.test(amount) && Number(amount) > 0;
  return (
    <div className="wl"><div className="wl-card">
      <h1>{t("requestTitle")}</h1>
      <label>{t("yourAddress")}<input value={recipient} onChange={(e) => { setTo(e.target.value.trim()); setLink(""); }} placeholder="0x…" /></label>
      <label>{t("amountCtzs")}<input value={amount} inputMode="decimal" onChange={(e) => { setAmount(e.target.value.trim()); setLink(""); }} placeholder="0" /></label>
      <button className="wl-btn" disabled={!valid} onClick={() => setLink(`${location.origin}/wallet?${new URLSearchParams({ to: recipient, amount }).toString()}`)}>{t("createLink")}</button>
      {link && <><p className="wl-address">{link}</p><button className="wl-btn" onClick={() => navigator.clipboard.writeText(link)}>{t("copyLink")}</button></>}
      <p className="wl-note">{t("testOnly")}</p>
    </div></div>
  );
}
