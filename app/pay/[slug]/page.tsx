"use client";
import { use, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAccount, useChainId, useReadContract, useSwitchChain, usePublicClient, useWriteContract } from "wagmi";
import { ConnectButton } from "@rainbow-me/rainbowkit";
import { parseUnits, formatUnits } from "viem";
import { erc20Abi, routerAbi } from "@/lib/abi";
import { CHAIN_ID, USDC, ROUTER } from "@/lib/config";
import { NETWORKS, type NetworkId } from "@/lib/validation";

type Link = { recipient_name: string; mobile_network: NetworkId; country: string; currency: "TZS" | "KES" };
type Quote = { rate: number; isMock: boolean; expiresAt: string };
type Step = "idle" | "preparing" | "approving" | "paying" | "confirming";

export default function Checkout({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params); const router = useRouter();
  const { address, isConnected } = useAccount(); const chainId = useChainId(); const { switchChain } = useSwitchChain();
  const pc = usePublicClient(); const { writeContractAsync } = useWriteContract();
  const [link, setLink] = useState<Link | null>(null); const [missing, setMissing] = useState(false);
  const [amount, setAmount] = useState("10"); const [quote, setQuote] = useState<Quote | null>(null);
  const [step, setStep] = useState<Step>("idle"); const [err, setErr] = useState("");

  const { data: balance } = useReadContract({ address: USDC, abi: erc20Abi, functionName: "balanceOf", args: address ? [address] : undefined, query: { enabled: !!address } });
  const { data: feeBps } = useReadContract({ address: ROUTER, abi: routerAbi, functionName: "feeBps" });

  useEffect(() => { fetch(`/api/links/${slug}`).then(async (r) => r.ok ? setLink(await r.json()) : setMissing(true)); }, [slug]);
  useEffect(() => { if (link) fetch(`/api/quote?currency=${link.currency}`).then(async (r) => setQuote(await r.json())); }, [link]);

  if (missing) return <p>This payment link does not exist or is disabled.</p>;
  if (!link) return <p className="text-muted">Loading…</p>;

  const amt = Number(amount) || 0;
  const fee = amt * (Number(feeBps ?? 0) / 10_000), net = amt - fee;
  const fiat = quote ? Math.floor(net * quote.rate * 100) / 100 : 0;
  const wrongNet = isConnected && chainId !== CHAIN_ID;
  const low = balance !== undefined && amt > Number(formatUnits(balance, 6));
  const invalid = amt <= 0 || amt > 10_000;

  async function pay() {
    setErr("");
    try {
      setStep("preparing");
      const pr = await fetch("/api/payments/prepare", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ slug, usdcAmount: amt }) });
      const prep = await pr.json(); if (!pr.ok) throw new Error(prep.error);
      const gross = parseUnits(amount, 6);
      const allowance = await pc!.readContract({ address: USDC, abi: erc20Abi, functionName: "allowance", args: [address!, ROUTER] });
      if (allowance < gross) {
        setStep("approving");
        const h = await writeContractAsync({ address: USDC, abi: erc20Abi, functionName: "approve", args: [ROUTER, gross] });
        await pc!.waitForTransactionReceipt({ hash: h });
      }
      setStep("paying");
      const hash = await writeContractAsync({ address: ROUTER, abi: routerAbi, functionName: "pay", args: [prep.paymentId, gross] });
      const rc = await pc!.waitForTransactionReceipt({ hash });
      if (rc.status !== "success") throw new Error("Transaction reverted on-chain");
      setStep("confirming");
      const cr = await fetch("/api/payments/confirm", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ paymentId: prep.paymentId, txHash: hash }) });
      const c = await cr.json(); if (!cr.ok) throw new Error(c.error);
      router.push(`/receipt/${c.transactionId}`);
    } catch (e) { setErr((e as { shortMessage?: string }).shortMessage ?? (e as Error).message); setStep("idle"); }
  }
  const label = { idle: "Approve and pay", preparing: "Preparing…", approving: "Approve USDC in your wallet…", paying: "Confirm payment in your wallet…", confirming: "Verifying on-chain…" }[step];

  return <div className="max-w-md space-y-6">
    <div><h1 className="text-2xl font-semibold">Pay {link.recipient_name}</h1>
      <p className="text-sm text-muted">{NETWORKS[link.mobile_network].label}, receives {link.currency}</p></div>
    <label className="block text-sm">Amount you send (USDC)
      <input inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} className="field mt-1" /></label>
    <dl className="divide-y divide-line border-y border-line text-sm">
      {[["CROP fee", `${fee.toFixed(2)} USDC`], ["Rate", quote ? `1 USDC = ${quote.rate} ${link.currency}` : "…"], ["Recipient gets (estimate)", `${fiat.toLocaleString()} ${link.currency}`]].map(([k, v]) =>
        <div key={k} className="flex justify-between py-2"><dt className="text-muted">{k}</dt><dd className="font-medium">{v}</dd></div>)}
    </dl>
    {quote?.isMock && <p className="text-sm text-warn">Development rate from the mock FX provider. Not a market rate.</p>}
    {!isConnected ? <ConnectButton /> : wrongNet ? <button className="btn" onClick={() => switchChain({ chainId: CHAIN_ID })}>Switch to Avalanche {CHAIN_ID === 43113 ? "Fuji" : ""}</button> : <>
      <p className="text-sm text-muted">Your USDC balance: {balance !== undefined ? formatUnits(balance, 6) : "…"}</p>
      {low && <p role="alert" className="text-sm text-bad">Not enough USDC in this wallet.</p>}
      <button className="btn w-full" disabled={step !== "idle" || low || invalid || !quote || !ROUTER} onClick={pay}>{label}</button></>}
    {err && <p role="alert" className="text-sm text-bad">{err}</p>}
  </div>;
}
