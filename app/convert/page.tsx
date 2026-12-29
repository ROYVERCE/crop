"use client";
import { useState } from "react";
import { erc20Abi, formatUnits, parseAbi, parseUnits } from "viem";
import { useAccount, usePublicClient, useReadContracts, useSwitchChain, useWriteContract } from "wagmi";
import { useSite } from "../site";
import "../wallet/wallet.css";

const FUJI = 43113;
const USDC = "0x5425890298aed601595a70AB815c96711a31Bc65";
const CTZS = process.env.NEXT_PUBLIC_CTZS_ADDRESS as `0x${string}`;
const POOL = process.env.NEXT_PUBLIC_CONVERSION_CONTRACT_ADDRESS as `0x${string}`;
const abi = parseAbi(["function rate() view returns (uint256)", "function buy(uint256,uint256)", "function sell(uint256,uint256)"]);
const show = (v?: bigint) => v === undefined ? "…" : Number(formatUnits(v, 6)).toLocaleString();

export default function Convert() {
  const { address, chainId } = useAccount();
  const { language } = useSite();
  const sw = language === "sw";
  const { switchChain } = useSwitchChain();
  const { writeContractAsync } = useWriteContract();
  const client = usePublicClient({ chainId: FUJI });
  const [buying, setBuying] = useState(true);
  const [amount, setAmount] = useState("");
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const [hash, setHash] = useState("");
  const from = buying ? USDC : CTZS;
  const to = buying ? CTZS : USDC;
  const user = address ?? POOL;
  const { data, refetch } = useReadContracts({
    contracts: [
      { address: POOL, abi, functionName: "rate", chainId: FUJI },
      { address: from, abi: erc20Abi, functionName: "balanceOf", args: [user], chainId: FUJI },
      { address: to, abi: erc20Abi, functionName: "balanceOf", args: [POOL], chainId: FUJI },
    ],
    query: { enabled: !!POOL && !!CTZS, refetchInterval: 5000 },
  });
  const rate = data?.[0].result as bigint | undefined;
  const balance = data?.[1].result as bigint | undefined;
  const pool = data?.[2].result as bigint | undefined;
  let units = 0n;
  try { if (/^\d+(\.\d{1,6})?$/.test(amount)) units = parseUnits(amount, 6); } catch {}
  const out = !rate ? 0n : buying ? units * rate : units / rate;
  const problem = !POOL || !CTZS ? (sw ? "Ubadilishaji haujawekwa bado." : "Conversion is not configured yet.") : units > (balance ?? 0n) ? (sw ? "Salio halitoshi." : "Not enough balance.") : out > (pool ?? 0n) ? (sw ? "Pool haina tokeni za kutosha." : "The pool does not hold that much.") : "";

  async function convert() {
    if (!client) { setStatus(sw ? "Mtandao haupatikani." : "Network client unavailable."); return; }
    setBusy(true); setHash("");
    try {
      setStatus(sw ? "Hatua ya 1 kati ya 2: idhinisha kwenye pochi" : "Step 1 of 2: approve in your wallet");
      const a = await writeContractAsync({ address: from, abi: erc20Abi, functionName: "approve", args: [POOL, units], chainId: FUJI });
      if ((await client.waitForTransactionReceipt({ hash: a })).status !== "success") throw new Error("Approval failed");
      setStatus(sw ? "Hatua ya 2 kati ya 2: thibitisha ubadilishaji" : "Step 2 of 2: confirm the conversion");
      const h = await writeContractAsync({ address: POOL, abi, functionName: buying ? "buy" : "sell", args: [units, out], chainId: FUJI });
      setHash(h); setStatus(sw ? "Inabadilisha…" : "Converting…");
      if ((await client.waitForTransactionReceipt({ hash: h })).status !== "success") throw new Error("Conversion failed");
      setStatus(sw ? "Imekamilika" : "Complete"); setAmount(""); refetch();
    } catch (e) { setStatus((e as Error).message.split("\n")[0]); }
    finally { setBusy(false); }
  }

  return <div className="wl"><div className="wl-card">
    <div className="wl-top"><div><span className="eyebrow">CROP / {sw ? "UBADILISHAJI" : "CONVERSION"}</span><h1>{sw ? "Badilisha tokeni" : "Convert tokens"}</h1></div><appkit-button balance="hide"/></div>
    <div className="wl-tabs"><button aria-pressed={buying} disabled={busy} onClick={() => { setBuying(true); setAmount(""); setStatus(""); }}>{sw ? "Nunua cTZS" : "Buy cTZS"}</button><button aria-pressed={!buying} disabled={busy} onClick={() => { setBuying(false); setAmount(""); setStatus(""); }}>{sw ? "Uza cTZS" : "Sell cTZS"}</button></div>
    <label>{sw ? "Unalipa" : "You pay"} ({buying ? "USDC" : "cTZS"}), {sw ? "salio" : "balance"} {address ? show(balance) : "…"}<input value={amount} inputMode="decimal" placeholder="0" disabled={busy} onChange={(e) => setAmount(e.target.value.trim())}/></label>
    <div className="wl-balance"><span>{sw ? "Utapokea" : "You receive"}</span><strong>{show(out)}</strong><span>{buying ? "cTZS" : "USDC"}</span></div>
    <p className="wl-note">{sw ? `Kiwango cha majaribio: 1 USDC = ${rate?.toString() ?? "…"} cTZS. Si kiwango cha soko.` : `Test rate: 1 USDC = ${rate?.toString() ?? "…"} cTZS. This is not a market rate.`}</p>
    {problem && <p className="wl-note">{problem}</p>}
    {address && chainId !== FUJI ? <button className="wl-btn" onClick={() => switchChain({ chainId: FUJI })}>{sw ? "Badilisha kwenda Avalanche Fuji" : "Switch to Avalanche Fuji"}</button> : <button className="wl-btn" disabled={!address || busy || out === 0n || !!problem} onClick={convert}>{busy ? (sw ? "Inafanya kazi…" : "Working…") : (sw ? "Endelea na ubadilishaji" : "Continue conversion")}</button>}
    <p className="wl-note" role="status">{status}</p>
    {hash && <a href={`https://testnet.snowtrace.io/tx/${hash}`} target="_blank" rel="noreferrer">{sw ? "Angalia muamala" : "View transaction"} ↗</a>}
    <p className="wl-note">{sw ? "Huu ni ubadilishaji wa majaribio tu. Tokeni hazina thamani ya fedha." : "This is a test conversion only. Tokens have no monetary value."}</p>
  </div></div>;
}
