"use client";
import { useEffect, useState } from "react";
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
  const { address, chainId } = useAccount();
  const { language } = useSite();
  const sw = language === "sw";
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

  useEffect(() => { if (address) QRCode.toDataURL(address, { margin: 2 }).then(setQr).catch(() => setQr("")); }, [address]);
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
  const status = error ? (sw ? "Haikutumwa. " : "Not sent. ") + error.message.split("\n")[0]
    : receipt.data?.status === "success" ? (sw ? "Imetumwa" : "Sent")
    : receipt.data?.status === "reverted" ? (sw ? "Muamala umeshindikana" : "Transaction failed")
    : receipt.error ? (sw ? "Imeshindikana kuthibitisha. Angalia explorer." : "Could not confirm. Check the explorer.")
    : hash ? (sw ? "Inasubiri uthibitisho" : "Waiting for confirmation") : "";

  return <div className="wl"><div className="wl-card">
    <div className="wl-top"><div><span className="eyebrow">CROP / {sw ? "POCHI YA MAJARIBIO" : "TEST WALLET"}</span><h1>{sw ? "Pochi yako" : "Your wallet"}</h1></div><appkit-button balance="hide"/></div>
    {!address ? <><p className="wl-note">{sw ? "Ingia kwa Google, barua pepe au unganisha pochi yako ili kuanza." : "Sign in with Google, email or connect your own wallet to get started."}</p></>
    : chainId !== FUJI ? <button className="wl-btn" onClick={() => switchChain({ chainId: FUJI })}>{sw ? "Badilisha kwenda Avalanche Fuji" : "Switch to Avalanche Fuji"}</button>
    : <>
      <div className="wl-balance">
        <div className="wl-tabs">{(["cTZS", "USDC"] as const).map((s) => <button key={s} aria-pressed={symbol === s} disabled={busy} onClick={() => { setSymbol(s); setAmount(""); reset(); }}>{s}</button>)}</div>
        {symbol === "cTZS" && <img src="/ctzs-coin.svg" alt="" width="58" height="58"/>}
        <strong>{!TOKEN ? (sw ? "Haijawekwa" : "Not configured") : token.data === undefined ? "…" : Number(formatUnits(balance, 6)).toLocaleString()}</strong>
        <span>{sw ? "salio la majaribio" : "test"} {symbol}</span>
        <span>{avax.data ? Number(formatUnits(avax.data.value, 18)).toFixed(4) : "…"} test AVAX {sw ? "kwa ada" : "for gas"}</span>
      </div>
      <div className="wl-actions">{[["Top up", "Ongeza"], ["Withdraw", "Toa"], ["Market", "Soko"]].map(([en, swLabel]) => <button key={en} onClick={() => setSoon(en)}>{sw ? swLabel : en}<br/>{sw ? "Baadaye" : "Soon"}</button>)}<button onClick={() => open({ view: "Account" })}>{sw ? "Akaunti" : "Account"}</button></div>
      {soon && <p className="wl-note" role="status">{sw ? "Huduma hii bado haipatikani. Mobile money na kadi zinachunguzwa kwa hatua zijazo." : `${soon} is not available yet. Mobile money and card options are planned for a later phase.`}</p>}
      <div className="wl-tabs"><button aria-pressed={tab === "send"} onClick={() => setTab("send")}>{sw ? "Tuma" : "Send"}</button><button aria-pressed={tab === "receive"} onClick={() => setTab("receive")}>{sw ? "Pokea" : "Receive"}</button></div>
      {tab === "send" ? <>
        <label>{sw ? "Anwani ya mpokeaji" : "Recipient address"}<input value={to} onChange={(e) => setTo(e.target.value.trim())} placeholder="0x…"/></label>
        <label>{sw ? "Kiasi cha" : "Amount in"} {symbol}<input value={amount} onChange={(e) => setAmount(e.target.value.trim())} inputMode="decimal" placeholder="0"/></label>
        {to && !isAddress(to) && <p className="wl-note">{sw ? "Anwani si sahihi." : "That address is not valid."}</p>}
        {units > balance && <p className="wl-note">{sw ? "Salio lako halitoshi." : "That is more than your balance."}</p>}
        <button className="wl-btn" disabled={!ready} onClick={() => writeContract({ address: TOKEN!, abi: erc20Abi, functionName: "transfer", args: [to as `0x${string}`, units], chainId: FUJI })}>{busy ? (sw ? "Inatuma…" : "Sending…") : (sw ? `Tuma ${symbol}` : `Send ${symbol}`)}</button>
        <p className="wl-note" role="status">{status}</p>
        {hash && <a href={`https://testnet.snowtrace.io/tx/${hash}`} target="_blank" rel="noreferrer">{sw ? "Angalia muamala kwenye explorer" : "View transaction on explorer"} ↗</a>}
      </> : <>
        {qr && <img className="wl-qr" src={qr} alt={sw ? "QR code ya anwani yako" : "QR code of your wallet address"}/>}
        <p className="wl-address">{address}</p>
        <button className="wl-btn" onClick={() => navigator.clipboard.writeText(address).then(() => setCopied(true)).catch(() => setCopied(false))}>{copied ? (sw ? "Imenakiliwa" : "Copied") : (sw ? "Nakili anwani" : "Copy address")}</button>
        <p className="wl-note">{sw ? "Tuma tokeni za majaribio za Avalanche Fuji pekee kwenye anwani hii." : "Only send Avalanche Fuji test tokens to this address."}</p>
      </>}
      <details><summary>{sw ? "Mipangilio" : "Settings"}</summary><p className="wl-note">{sw ? "Mtandao: Avalanche Fuji (testnet)" : "Network: Avalanche Fuji (testnet)"}</p><p className="wl-note"><a href={`https://testnet.snowtrace.io/address/${address}`} target="_blank" rel="noreferrer">{sw ? "Miamala yangu kwenye explorer" : "My transactions on the explorer"}</a></p><button className="wl-btn" onClick={() => disconnect()}>{sw ? "Tenganisha pochi" : "Disconnect wallet"}</button></details>
    </>}
  </div></div>;
}
