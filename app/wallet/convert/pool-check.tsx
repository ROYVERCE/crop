"use client";
import { useEffect, useState } from "react";
import { formatUnits, parseAbi, parseUnits } from "viem";
import { useBalance, usePublicClient, useReadContract, useWriteContract } from "wagmi";

const FUJI = 43113;
const abi = parseAbi(["function paused() view returns (bool)", "function rate() view returns (uint256)", "function balanceOf(address) view returns (uint256)", "function owner() view returns (address)", "function mint(address,uint256)"]);

type Props = { address?: `0x${string}`; chainId?: number; pool: `0x${string}`; usdc: `0x${string}`; ctzs: `0x${string}` };

export default function PoolCheck({ address, chainId, pool, usdc, ctzs }: Props) {
  const client = usePublicClient({ chainId: FUJI });
  const [code, setCode] = useState<boolean | null>(); const [note, setNote] = useState("");
  const { writeContractAsync } = useWriteContract();
  useEffect(() => { client?.getBytecode({ address: pool }).then(c => setCode(!!c && c !== "0x")).catch(() => setCode(null)); }, [client, pool]);
  const rate = useReadContract({ address: pool, abi, functionName: "rate", chainId: FUJI });
  const paused = useReadContract({ address: pool, abi, functionName: "paused", chainId: FUJI });
  const stock = useReadContract({ address: ctzs, abi, functionName: "balanceOf", args: [pool], chainId: FUJI });
  const mine = useReadContract({ address: usdc, abi, functionName: "balanceOf", args: [address ?? pool], chainId: FUJI, query: { enabled: !!address } });
  const owner = useReadContract({ address: ctzs, abi, functionName: "owner", chainId: FUJI });
  const gas = useBalance({ address, chainId: FUJI });
  const n = (v?: bigint, d = 6) => v === undefined ? "?" : Number(formatUnits(v, d)).toLocaleString(undefined, { maximumFractionDigits: 4 });
  const checks: [string, boolean | undefined, string][] = [
    ["Wallet connected on Fuji", !!address && chainId === FUJI, !address ? "connect your wallet" : "switch network"],
    ["Conversion contract found", code === null ? false : code, code === null ? "could not reach the Fuji network" : pool],
    ["Rate readable", rate.isError ? false : rate.data !== undefined ? rate.data > 0n : undefined, rate.data ? "1 USDC = " + rate.data + " cTZS" : "no answer"],
    ["Conversion is open", paused.isError ? false : paused.data === undefined ? undefined : !paused.data, paused.data ? "paused by the owner" : ""],
    ["Pool has cTZS", stock.data === undefined ? undefined : !!rate.data && stock.data >= rate.data * 1_000_000n, n(stock.data) + " cTZS (1 USDC needs " + (rate.data ?? 2500n) + ")"],
    ["You have test USDC", mine.data === undefined ? undefined : mine.data > 0n, n(mine.data) + " USDC"],
    ["You have AVAX for gas", gas.data === undefined ? undefined : gas.data.value > 0n, n(gas.data?.value, 18) + " AVAX"],
  ];
  const isOwner = !!address && owner.data?.toLowerCase() === address.toLowerCase();
  const failed = checks.filter(c => c[1] === false).length;
  async function fill() {
    try {
      setNote("Confirm in your wallet…");
      const hash = await writeContractAsync({ address: ctzs, abi, functionName: "mint", args: [pool, parseUnits("1000000", 6)], chainId: FUJI });
      setNote("Filling the pool…"); await client!.waitForTransactionReceipt({ hash }); await stock.refetch(); setNote("Pool filled.");
    } catch (e) { setNote((e as Error).message.split("\n")[0]); }
  }
  return <details className="pool-check" open={failed > 0 && !!address}>
    <summary>Conversion status {failed > 0 ? `· ${failed} to fix` : ""}</summary>
    <ul>{checks.map(([label, ok, detail]) => <li key={label} data-ok={ok === undefined ? "wait" : ok}>
      <b>{ok === undefined ? "…" : ok ? "✓" : "✕"}</b><span>{label}<small>{detail}</small></span></li>)}</ul>
    {isOwner && <button type="button" className="cv-go" onClick={fill}>Add 1,000,000 test cTZS to the pool</button>}
    {note && <p role="status">{note}</p>}
  </details>;
}
