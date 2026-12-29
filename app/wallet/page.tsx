"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { erc20Abi, formatUnits, isAddress, parseUnits } from "viem";
import { useAccount, useBalance, useReadContract, useSwitchChain, useWaitForTransactionReceipt, useWriteContract } from "wagmi";
import QRCode from "qrcode";
import { useAppKit, useDisconnect } from "@reown/appkit/react";
import { useSite } from "../site";

const FUJI = 43113;
const TOKENS = {
  cTZS: process.env.NEXT_PUBLIC_CTZS_ADDRESS as `0x${string}` | undefined,
  USDC: "0x5425890298aed601595a70AB815c96711a31Bc65" as `0x${string}`,
};

export default function Wallet() {
  const { t } = useSite();
  const { address, chainId } = useAccount();
  const { switchChain } = useSwitchChain();
  const [tab, setTab] = useState<"send" | "receive">("send");
  const [to, setTo] = useState("");
  const [amount, setAmount] = useState("");
  const [copied, setCopied] = useState(false);
  const [symbol, setSymbol] = useState<keyof typeof TOKENS>("cTZS");
  const [qr, setQr] = useState("");
  const [soon, setSoon] = useState("");
  const { open } = useAppKit();
  const { disconnect } = useDisconnect();
  const TOKEN = TOKENS[symbol];
  useEffect(() => { if (address) QRCode.toDataURL(address, { margin: 2 }).then(setQr); }, [address]);
  useEffect(() => {
    const q = new URLSearchParams(location.search);
    setTo(q.get("to") ?? "");
    setAmount(q.get("amount") ?? "");
  }, []);
  const avax = useBalance({ address, chainId: FUJI });
  const token = useReadContract({ address: TOKEN, abi: erc20Abi, functionName: "balanceOf", args: address ? [address] : undefined, chainId: FUJI, query: { enabled: !!address && !!TOKEN, refetchInterval: 5000 } });
  const { writeContract, data: hash, isPending, error, reset } = useWriteContract();
  const receipt = useWaitForTransactionReceipt({ hash, chainId: FUJI });

  let units = 0n;
  try { if (/^\d+(\.\d{1,6})?$/.test(amount)) units = parseUnits(amount, 6); } catch {}
  const balance = token.data ?? 0n;
  const busy = isPending || (!!hash && receipt.isLoading);
  const ready = !!TOKEN && isAddress(to) && units > 0n && units <= balance && !busy;
  const status = error ? "Not sent. " + error.message.split("\n")[0]
    : receipt.data?.status === "success" ? t("sent")
    : receipt.data?.status === "reverted" ? t("failed")
    : receipt.error ? "Could not confirm. Check the explorer."
    : hash ? t("waiting") : "";

  return (
    <div className="wl">
      <div className="wl-card">
        <div className="wl-top"><img src="/crop-mark.svg" alt="" width={32} height={32} /><appkit-button balance="hide" /></div>
        {!address ? <><p className="wl-note">{t("walletIntro")}</p><Link className="wl-btn" href="/signin">{t("connect")} / Sign in ↗</Link><p className="wl-note">Email and Google accounts are separate from external wallet custody. Connect a wallet to send on-chain assets.</p></>
        : chainId !== FUJI ? <button className="wl-btn" onClick={() => switchChain({ chainId: FUJI })}>{t("switchNetwork")}</button>
        : <>
          <div className="wl-balance">
            <div className="wl-tabs">{(["cTZS", "USDC"] as const).map((s) => <button key={s} aria-pressed={symbol === s} disabled={busy} onClick={() => { setSymbol(s); setAmount(""); reset(); }}>{s}</button>)}</div>
            {symbol === "cTZS" && <img src="/ctzs-coin.svg" alt="" width={64} height={64} />}
            <strong>{!TOKEN ? t("notSet") : token.data === undefined ? "…" : Number(formatUnits(balance, 6)).toLocaleString()}</strong>
            <span>{t("testWord")} {symbol}</span>
            <span>{avax.data ? Number(formatUnits(avax.data.value, 18)).toFixed(4) : "…"} {t("testAvax")}</span>
          </div>
          <div className="wallet-tools"><Link href="/wallet/convert"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M4 7h15m-4-4 4 4-4 4M20 17H5m4 4-4-4 4-4"/></svg><span>{t("convertTitle")}</span></Link><Link href="/wallet/request"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M12 3v18M3 12h18"/><rect x="3" y="3" width="18" height="18" rx="4"/></svg><span>{t("requestTitle")}</span></Link></div>
          <div className="wl-actions">{[[t("topup"),"topup"],[t("withdraw"),"withdraw"],[t("market"),"market"]].map(([label,key]) => <button key={key} onClick={() => setSoon(label)}>{label}<br />—</button>)}<button onClick={() => open({ view: "Account" })}>{t("account")}</button></div>
          {soon && <p className="wl-note" role="status">{soon}: {t("notAvailable")}</p>}
          <div className="wl-tabs">
            {(["send", "receive"] as const).map((tabName) => <button key={tabName} aria-pressed={tab === tabName} onClick={() => setTab(tabName)}>{tabName === "send" ? t("send") : t("receive")}</button>)}
          </div>
          {tab === "send" ? <>
            <label>{t("recipient")}<input value={to} onChange={(e) => setTo(e.target.value.trim())} placeholder="0x…" /></label>
            <label>{t("amount")} in {symbol}<input value={amount} onChange={(e) => setAmount(e.target.value.trim())} inputMode="decimal" placeholder="0" /></label>
            {to && !isAddress(to) && <p className="wl-note">{t("invalidAddress")}</p>}
            {units > balance && <p className="wl-note">{t("tooMuch")}</p>}
            <button className="wl-btn" disabled={!ready} onClick={() => writeContract({ address: TOKEN!, abi: erc20Abi, functionName: "transfer", args: [to as `0x${string}`, units], chainId: FUJI })}>{busy ? t("sending") : `${t("sendToken")} ${symbol}`}</button>
            <p className="wl-note" role="status">{status}</p>
            {hash && <a href={`https://testnet.snowtrace.io/tx/${hash}`} target="_blank" rel="noreferrer">{t("viewExplorer")}</a>}
          </> : <>
            {qr && <img className="wl-qr" src={qr} alt="QR code of your address" />}
            <p className="wl-address">{address}</p>
            <button className="wl-btn" onClick={() => navigator.clipboard.writeText(address).then(() => setCopied(true))}>{copied ? t("copied") : t("copyAddress")}</button>
            <p className="wl-note">{t("onlyTest")}</p>
          </>}
          <details><summary>{t("settings")}</summary>
            <p className="wl-note">{t("network")}: Avalanche Fuji (testnet)</p>
            <p className="wl-note"><a href={`https://testnet.snowtrace.io/address/${address}`} target="_blank" rel="noreferrer">My transactions on the explorer</a></p>
            <button className="wl-btn" onClick={() => disconnect()}>{t("disconnect")}</button>
          </details>
        </>}
      </div>
    </div>
  );
}
