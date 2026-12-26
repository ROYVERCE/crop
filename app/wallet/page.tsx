"use client";
import { useEffect, useState } from "react";
import { erc20Abi, formatUnits, isAddress, parseUnits } from "viem";
import { useAccount, useBalance, useReadContract, useSwitchChain, useWaitForTransactionReceipt, useWriteContract } from "wagmi";
import QRCode from "qrcode";
import { useAppKit, useDisconnect } from "@reown/appkit/react";

const FUJI = 43113;
const TOKENS = {
  cTZS: process.env.NEXT_PUBLIC_CTZS_ADDRESS as `0x${string}` | undefined,
  USDC: "0x5425890298aed601595a70AB815c96711a31Bc65" as `0x${string}`,
};

export default function Wallet() {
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
    : receipt.data?.status === "success" ? "Sent"
    : receipt.data?.status === "reverted" ? "Transaction failed"
    : receipt.error ? "Could not confirm. Check the explorer."
    : hash ? "Waiting for confirmation" : "";

  return (
    <div className="wl">
      <div className="wl-card">
        <div className="wl-top"><img src="/crop-mark.svg" alt="" width={32} height={32} /><appkit-button balance="hide" /></div>
        {!address ? <p className="wl-note">Sign in with Google, email or your own wallet to start.</p>
        : chainId !== FUJI ? <button className="wl-btn" onClick={() => switchChain({ chainId: FUJI })}>Switch to Avalanche Fuji</button>
        : <>
          <div className="wl-balance">
            <div className="wl-tabs">{(["cTZS", "USDC"] as const).map((s) => <button key={s} aria-pressed={symbol === s} disabled={busy} onClick={() => { setSymbol(s); setAmount(""); reset(); }}>{s}</button>)}</div>
            {symbol === "cTZS" && <img src="/ctzs-coin.svg" alt="" width={64} height={64} />}
            <strong>{!TOKEN ? "Not set up" : token.data === undefined ? "…" : Number(formatUnits(balance, 6)).toLocaleString()}</strong>
            <span>test {symbol}</span>
            <span>{avax.data ? Number(formatUnits(avax.data.value, 18)).toFixed(4) : "…"} test AVAX for gas</span>
          </div>
          <div className="wl-actions">{["Top up", "Withdraw", "Market"].map((a) => <button key={a} onClick={() => setSoon(a)}>{a}<br />Soon</button>)}<button onClick={() => open({ view: "Account" })}>Account</button></div>
          {soon && <p className="wl-note" role="status">{soon} is not available yet. Mobile money and card options will come later.</p>}
          <div className="wl-tabs">
            {(["send", "receive"] as const).map((t) => <button key={t} aria-pressed={tab === t} onClick={() => setTab(t)}>{t === "send" ? "Send" : "Receive"}</button>)}
          </div>
          {tab === "send" ? <>
            <label>Recipient address<input value={to} onChange={(e) => setTo(e.target.value.trim())} placeholder="0x…" /></label>
            <label>Amount in {symbol}<input value={amount} onChange={(e) => setAmount(e.target.value.trim())} inputMode="decimal" placeholder="0" /></label>
            {to && !isAddress(to) && <p className="wl-note">That address is not valid.</p>}
            {units > balance && <p className="wl-note">That is more than your balance.</p>}
            <button className="wl-btn" disabled={!ready} onClick={() => writeContract({ address: TOKEN!, abi: erc20Abi, functionName: "transfer", args: [to as `0x${string}`, units], chainId: FUJI })}>{busy ? "Sending…" : `Send ${symbol}`}</button>
            <p className="wl-note" role="status">{status}</p>
            {hash && <a href={`https://testnet.snowtrace.io/tx/${hash}`} target="_blank" rel="noreferrer">View on explorer</a>}
          </> : <>
            {qr && <img className="wl-qr" src={qr} alt="QR code of your address" />}
            <p className="wl-address">{address}</p>
            <button className="wl-btn" onClick={() => navigator.clipboard.writeText(address).then(() => setCopied(true))}>{copied ? "Copied" : "Copy address"}</button>
            <p className="wl-note">Only send Avalanche Fuji test tokens to this address.</p>
          </>}
          <details><summary>Settings</summary>
            <p className="wl-note">Network: Avalanche Fuji (testnet)</p>
            <p className="wl-note"><a href={`https://testnet.snowtrace.io/address/${address}`} target="_blank" rel="noreferrer">My transactions on the explorer</a></p>
            <button className="wl-btn" onClick={() => disconnect()}>Disconnect wallet</button>
          </details>
        </>}
      </div>
    </div>
  );
}
