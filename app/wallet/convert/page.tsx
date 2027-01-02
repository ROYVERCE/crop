"use client";
import { useState } from "react";
import { erc20Abi, formatUnits, parseAbi, parseUnits } from "viem";
import { useAccount, useBalance, usePublicClient, useReadContracts, useSwitchChain, useWriteContract } from "wagmi";
import {useAppKit} from "@reown/appkit/react";
import PoolCheck from "./pool-check";
import { maxInput, problem as check, quote } from "../../../lib/convert";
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
  const [review, setReview] = useState(false);
  const gas = useBalance({ address, chainId: FUJI });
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
  const { out, spend } = rate ? quote(units, rate, buying) : { out: 0n, spend: 0n };
  const problem = check({ units, rate, balance, pool, gas: gas.data?.value, buying });
  const max = rate && balance !== undefined && pool !== undefined ? maxInput(balance, pool, rate, buying) : 0n;

  async function convert() {
    setReview(false); setBusy(true); setHash("");
    try {
      setStatus(t("approve"));
      const a = await writeContractAsync({ address: from, abi: erc20Abi, functionName: "approve", args: [POOL, spend], chainId: FUJI });
      if ((await client!.waitForTransactionReceipt({ hash: a })).status !== "success") throw new Error("Approval failed");
      setStatus(t("confirm"));
      await client!.simulateContract({ account: address, address: POOL, abi, functionName: buying ? "buy" : "sell", args: [units, out] });
      const h = await writeContractAsync({ address: POOL, abi, functionName: buying ? "buy" : "sell", args: [units, out], chainId: FUJI });
      setHash(h); setStatus(t("converting"));
      if ((await client!.waitForTransactionReceipt({ hash: h })).status !== "success") throw new Error("Conversion failed");
      setStatus(t("done")); setAmount(""); refetch();
    } catch (e) {
      setStatus((e as Error).message.split("\n")[0]);
    }
    setBusy(false);
  }

  const sym = buying ? "USDC" : "cTZS", other = buying ? "cTZS" : "USDC";
  const icon = (x: string) => <span className="cv-token"><img src={x === "USDC" ? "/usdc-coin.svg" : "/ctzs-coin.svg"} alt="" width="28" height="28" />{x}</span>;
  return (
    <div className="cv">
      <h1>Convert</h1>
      <p className="cv-note">Fuji testnet only. These tokens are not real money.</p>
      <div className="cv-box">
        <small>You pay · Balance {address ? show(balance ?? 0n) : "0"}</small>
        <div><input aria-label={"Amount in " + sym} value={amount} inputMode="decimal" placeholder="0" disabled={busy} onChange={(e) => setAmount(e.target.value.trim())} />{icon(sym)}</div>
        <button type="button" className="cv-max" disabled={busy || max === 0n} onClick={() => setAmount(formatUnits(max, 6))}>Use max</button>
      </div>
      <button type="button" className={buying ? "cv-swap" : "cv-swap flipped"} aria-label="Swap direction" disabled={busy} onClick={() => { setBuying(!buying); setAmount(""); setStatus(""); setHash(""); }}>⇅</button>
      <div className="cv-box">
        <small>You receive</small>
        <div><output>{units && rate ? show(out) : "0"}</output>{icon(other)}</div>
      </div>
      <p className="cv-rate"><span>Rate</span><b>{rate ? `1 USDC = ${Number(rate).toLocaleString()} cTZS` : "Loading…"}</b></p>
      {address && <p className="cv-rate"><span>Pool can pay out</span><b>{show(pool)} {other}</b></p>}
      {address && <p className="cv-rate"><span>From wallet</span><b>{address.slice(0, 6)}…{address.slice(-4)}</b></p>}
      {address && chainId === FUJI && problem && <p role="alert" className="cv-alert">{problem}{gas.data?.value === 0n && <> <a href="https://core.app/tools/testnet-faucet/" target="_blank" rel="noreferrer">Get test AVAX</a></>}</p>}
      {!address ? <button className="cv-go" onClick={() => open({ view: "Connect" })}>Connect wallet</button> : chainId !== FUJI ? <button className="cv-go" onClick={() => switchChain({ chainId: FUJI })}>{t("switchNetwork")}</button> : <button className="cv-go" disabled={busy || out === 0n || !!problem} onClick={() => setReview(true)}>{busy ? t("working") : units ? "Review conversion" : "Enter an amount"}</button>}
      {review && <div className="cv-sheet" role="dialog" aria-modal="true" aria-label="Confirm conversion"><div>
        <h2>Confirm conversion</h2>
        <p className="cv-rate"><span>You pay</span><b>{formatUnits(spend, 6)} {sym}</b></p>
        <p className="cv-rate"><span>You receive</span><b>{formatUnits(out, 6)} {other}</b></p>
        <p className="cv-rate"><span>Rate (illustrative)</span><b>1 USDC = {String(rate)} cTZS</b></p>
        <p className="cv-note">Your wallet may ask twice: first to approve, then to convert.</p>
        <button type="button" className="cv-go" onClick={convert} disabled={!!problem}>Confirm</button>
        <button type="button" className="cv-cancel" onClick={() => setReview(false)}>Cancel</button>
      </div></div>}
      <p role="status">{busy && <i className="spin" />}{status}</p>
      <PoolCheck address={address} chainId={chainId} pool={POOL} usdc={USDC} ctzs={CTZS} />
      {hash && <a href={`https://testnet.snowtrace.io/tx/${hash}`} target="_blank" rel="noreferrer">{t("viewExplorer")}</a>}
    </div>
  );
}
