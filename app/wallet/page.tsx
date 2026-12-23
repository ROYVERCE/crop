"use client";
import { useEffect, useState } from "react";
import { ConnectButton } from "@rainbow-me/rainbowkit";
import { erc20Abi, formatUnits, isAddress, parseUnits } from "viem";
import { useAccount, useBalance, useReadContract, useSwitchChain, useWaitForTransactionReceipt, useWriteContract } from "wagmi";
import "./wallet.css";

const FUJI = 43113;
const TOKEN = process.env.NEXT_PUBLIC_CTZS_ADDRESS as `0x${string}` | undefined;

export default function Wallet() {
  const { address, chainId } = useAccount();
  const { switchChain } = useSwitchChain();
  const [tab, setTab] = useState<"send" | "receive">("send");
  const [to, setTo] = useState("");
  const [amount, setAmount] = useState("");
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    const q = new URLSearchParams(location.search);
    setTo(q.get("to") ?? "");
    setAmount(q.get("amount") ?? "");
  }, []);
  const avax = useBalance({ address, chainId: FUJI });
  const token = useReadContract({ address: TOKEN, abi: erc20Abi, functionName: "balanceOf", args: address ? [address] : undefined, chainId: FUJI, query: { enabled: !!address && !!TOKEN, refetchInterval: 5000 } });
  const { writeContract, data: hash, isPending, error } = useWriteContract();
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
        <div className="wl-top"><img src="/crop-mark.svg" alt="" width={32} height={32} /><ConnectButton showBalance={false} /></div>
        {!address ? <p className="wl-note">Connect a wallet to see your test balances.</p>
        : chainId !== FUJI ? <button className="wl-btn" onClick={() => switchChain({ chainId: FUJI })}>Switch to Avalanche Fuji</button>
        : <>
          <div className="wl-balance">
            <img src="/ctzs-coin.svg" alt="" width={64} height={64} />
            <strong>{!TOKEN ? "Not set up" : token.data === undefined ? "…" : Number(formatUnits(balance, 6)).toLocaleString()}</strong>
            <span>test cTZS, not backed by shillings</span>
            <span>{avax.data ? Number(formatUnits(avax.data.value, 18)).toFixed(4) : "…"} test AVAX for gas</span>
          </div>
          <div className="wl-tabs">
            {(["send", "receive"] as const).map((t) => <button key={t} aria-pressed={tab === t} onClick={() => setTab(t)}>{t === "send" ? "Send" : "Receive"}</button>)}
          </div>
          {tab === "send" ? <>
            <label>Recipient address<input value={to} onChange={(e) => setTo(e.target.value.trim())} placeholder="0x…" /></label>
            <label>Amount in cTZS<input value={amount} onChange={(e) => setAmount(e.target.value.trim())} inputMode="decimal" placeholder="0" /></label>
            {to && !isAddress(to) && <p className="wl-note">That address is not valid.</p>}
            {units > balance && <p className="wl-note">That is more than your balance.</p>}
            <button className="wl-btn" disabled={!ready} onClick={() => writeContract({ address: TOKEN!, abi: erc20Abi, functionName: "transfer", args: [to as `0x${string}`, units], chainId: FUJI })}>{busy ? "Sending…" : "Send cTZS"}</button>
            <p className="wl-note" role="status">{status}</p>
            {hash && <a href={`https://testnet.snowtrace.io/tx/${hash}`} target="_blank" rel="noreferrer">View on explorer</a>}
          </> : <>
            <p className="wl-address">{address}</p>
            <button className="wl-btn" onClick={() => navigator.clipboard.writeText(address).then(() => setCopied(true))}>{copied ? "Copied" : "Copy address"}</button>
            <p className="wl-note">Only send Avalanche Fuji test tokens to this address.</p>
          </>}
        </>}
      </div>
    </div>
  );
}
