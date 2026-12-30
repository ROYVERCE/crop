"use client";
import { useState } from "react";
import { erc20Abi, formatUnits, parseAbi, parseUnits } from "viem";
import { useAccount, usePublicClient, useReadContracts, useSwitchChain, useWriteContract } from "wagmi";
import {useAppKit} from "@reown/appkit/react";
import "../wallet.css";
import { useSite } from "../../site";

const FUJI = 43113;
const USDC = "0x5425890298aed601595a70AB815c96711a31Bc65";
const CTZS = (process.env.NEXT_PUBLIC_CTZS_ADDRESS || "0x0357d6052749457223700028b0870908865AAd10") as `0x${string}`;
const POOL = (process.env.NEXT_PUBLIC_CONVERSION_CONTRACT_ADDRESS || "0xC36915509a63Cd9986496574537c4Bd92e5103DE") as `0x${string}`;
const abi = parseAbi(["function rate() view returns (uint256)", "function buy(uint256,uint256)", "function sell(uint256,uint256)"]);
const show = (v?: bigint) => v === undefined ? "…" : Number(formatUnits(v, 6)).toLocaleString();

export default function Convert() {
  const { t } = useSite();
  const { address, chainId } = useAccount();const {open}=useAppKit();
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
  const problem = !POOL || !CTZS ? t("notConfigured") : units > (balance ?? 0n) ? t("notEnough") : out > (pool ?? 0n) ? t("poolLow") : "";

  async function convert() {
    setBusy(true); setHash("");
    try {
      setStatus(t("approve"));
      const a = await writeContractAsync({ address: from, abi: erc20Abi, functionName: "approve", args: [POOL, units], chainId: FUJI });
      if ((await client!.waitForTransactionReceipt({ hash: a })).status !== "success") throw new Error("Approval failed");
      setStatus(t("confirm"));
      const h = await writeContractAsync({ address: POOL, abi, functionName: buying ? "buy" : "sell", args: [units, out], chainId: FUJI });
      setHash(h); setStatus(t("converting"));
      if ((await client!.waitForTransactionReceipt({ hash: h })).status !== "success") throw new Error("Conversion failed");
      setStatus(t("done")); setAmount(""); refetch();
    } catch (e) {
      setStatus((e as Error).message.split("\n")[0]);
    }
    setBusy(false);
  }

  return (
    <div className="wl wallet-convert-page"><div className="wl-card">
      <div className="wl-top"><div><span className="eyebrow">CROP WALLET / EXCHANGE</span><h1>{t("convertTitle")}</h1></div><appkit-button balance="hide" /></div>
      <label><span className="convert-token-label"><img src={buying?"/usdc-coin.svg":"/ctzs-coin.svg"} alt="" width="30" height="30"/>{t("youPay")} ({buying ? "USDC" : "cTZS"}) · {t("balance")}: {address ? show(balance) : "…"}</span>
        <input value={amount} inputMode="decimal" placeholder="0" disabled={busy} onChange={(e) => setAmount(e.target.value.trim())} />
      </label>
      <button className="wl-btn" aria-label="Swap direction" disabled={busy} onClick={() => { setBuying(!buying); setAmount(""); setStatus(""); setHash(""); }}>⇅</button>
      <div className="wl-balance"><span className="convert-token-label"><img src={buying?"/ctzs-coin.svg":"/usdc-coin.svg"} alt="" width="30" height="30"/>{t("youReceive")} · {buying ? "cTZS" : "USDC"}</span><strong>{show(out)}</strong></div>
      <p className="wl-note">{t("testRate")}: 1 USDC = {rate?.toString() ?? "…"} cTZS. This is a testnet contract rate, not a live market quote or guaranteed redemption price.</p>
      {problem && <p className="wl-note">{problem}</p>}
      {!address?<button className="wl-btn" onClick={()=>open({view:"Connect"})}>Connect wallet to continue</button>:chainId!==FUJI?<button className="wl-btn" onClick={() => switchChain({ chainId: FUJI })}>{t("switchNetwork")}</button>:<button className="wl-btn" disabled={busy || out === 0n || !!problem} onClick={convert}>{busy ? t("working") : t("convertAction")}</button>}
      <p className="wl-note" role="status">{status}</p>
      {hash && <a href={`https://testnet.snowtrace.io/tx/${hash}`} target="_blank" rel="noreferrer">{t("viewExplorer")}</a>}
    </div></div>
  );
}
