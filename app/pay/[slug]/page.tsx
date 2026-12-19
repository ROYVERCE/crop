"use client";

import { use, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  useAccount, useChainId, usePublicClient, useReadContract,
  useSwitchChain, useWriteContract,
} from "wagmi";
import { ConnectButton } from "@rainbow-me/rainbowkit";
import { formatUnits, parseUnits } from "viem";
import { erc20Abi, routerAbi } from "@/lib/abi";
import { CROP_PAYMENT_CHAINS } from "@/lib/payment-chains";
import { NETWORKS, type NetworkId } from "@/lib/validation";

type LinkData = { recipient_name: string; mobile_network: NetworkId; country: string; currency: "TZS" | "KES" };
type Quote = { rate: number; isMock: boolean; expiresAt: string; provider: string };
type Step = "idle" | "preparing" | "approving" | "paying" | "confirming";

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export default function Checkout({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  const router = useRouter();
  const { address, isConnected } = useAccount();
  const connectedChainId = useChainId();
  const { switchChainAsync } = useSwitchChain();
  const { writeContractAsync } = useWriteContract();

  const enabledChains = useMemo(() => CROP_PAYMENT_CHAINS.filter((c) => c.enabled), []);
  const [selectedChainId, setSelectedChainId] = useState<number>(enabledChains[0]?.id ?? 43113);
  const selectedChain = CROP_PAYMENT_CHAINS.find((c) => c.id === selectedChainId);
  const typedChainId = selectedChainId as 43113 | 80002 | 97;
  const publicClient = usePublicClient({ chainId: typedChainId });

  const [link, setLink] = useState<LinkData | null>(null);
  const [loadingLink, setLoadingLink] = useState(true);
  const [amount, setAmount] = useState("10");
  const [quote, setQuote] = useState<Quote | null>(null);
  const [quoteError, setQuoteError] = useState("");
  const [step, setStep] = useState<Step>("idle");
  const [error, setError] = useState("");
  const [paymentId, setPaymentId] = useState("");
  const [submittedHash, setSubmittedHash] = useState("");
  const [verifying, setVerifying] = useState(false);

  const tokenAddress = selectedChain?.tokenAddress;
  const routerAddress = selectedChain?.routerAddress;
  const chainReady = Boolean(selectedChain?.enabled && tokenAddress && routerAddress);
  const { data: balance, refetch: refetchBalance } = useReadContract({
    address: tokenAddress,
    abi: erc20Abi,
    functionName: "balanceOf",
    args: address ? [address] : undefined,
    chainId: typedChainId,
    query: { enabled: Boolean(address && chainReady) },
  });
  const { data: feeBps } = useReadContract({
    address: routerAddress,
    abi: routerAbi,
    functionName: "feeBps",
    chainId: typedChainId,
    query: { enabled: chainReady },
  });

  useEffect(() => {
    let active = true;
    setLoadingLink(true);
    fetch(`/api/links/${encodeURIComponent(slug)}`, { cache: "no-store" })
      .then(async (res) => {
        const body = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(body.error || "This payment link is unavailable.");
        if (active) setLink(body);
      })
      .catch((e) => { if (active) setError(e.message || "Could not load payment link."); })
      .finally(() => { if (active) setLoadingLink(false); });
    return () => { active = false; };
  }, [slug]);

  useEffect(() => {
    if (!link) return;
    let active = true;
    setQuote(null);
    setQuoteError("");
    fetch(`/api/quote?currency=${link.currency}&chainId=${selectedChainId}`, { cache: "no-store" })
      .then(async (res) => {
        const body = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(body.error || "Exchange rate is unavailable.");
        if (active) setQuote(body);
      })
      .catch((e) => { if (active) setQuoteError(e.message || "Could not load the exchange rate."); });
    return () => { active = false; };
  }, [link, selectedChainId]);

  const amountNumber = Number(amount);
  const amountValid = /^\d+(\.\d{1,6})?$/.test(amount) && Number.isFinite(amountNumber) && amountNumber > 0 && amountNumber <= 10_000;
  const feeRate = Number(feeBps ?? 100) / 10_000;
  const fee = amountValid ? amountNumber * feeRate : 0;
  const fiat = quote && amountValid ? Math.floor((amountNumber - fee) * quote.rate * 100) / 100 : 0;
  const wrongNetwork = isConnected && connectedChainId !== selectedChainId;
  const lowBalance = balance !== undefined && amountValid && parseUnits(amount, 6) > balance;
  const busy = step !== "idle";

  async function confirmSubmittedPayment(id: string, hash: string) {
    setVerifying(true);
    setError("");
    try {
      for (let attempt = 0; attempt < 5; attempt++) {
        const response = await fetch("/api/payments/confirm", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ paymentId: id, txHash: hash }),
        });
        const body = await response.json().catch(() => ({}));
        if (response.ok && body.transactionId) {
          router.push(`/receipt/${body.transactionId}`);
          return;
        }
        if (response.status === 202 || body.pending) {
          await delay(2500);
          continue;
        }
        throw new Error(body.error || "The transaction was sent, but CROP could not verify it yet.");
      }
      throw new Error("Your payment is on-chain, but confirmation is still pending. Do not pay again. Retry verification below.");
    } catch (e) {
      setError((e as Error).message || "Verification is pending.");
      setStep("confirming");
    } finally {
      setVerifying(false);
    }
  }

  async function pay() {
    if (!address || !selectedChain || !tokenAddress || !routerAddress || !publicClient) return;
    setError("");
    setStep("preparing");
    let sentHash = "";
    try {
      if (wrongNetwork) await switchChainAsync({ chainId: selectedChainId as 43113 | 80002 | 97 });
      const preparedResponse = await fetch("/api/payments/prepare", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ slug, amount: amountNumber, chainId: selectedChainId, senderWallet: address }),
      });
      const prepared = await preparedResponse.json().catch(() => ({}));
      if (!preparedResponse.ok) throw new Error(prepared.error || "Could not prepare payment.");
      setPaymentId(prepared.paymentId);
      if (prepared.quote) setQuote(prepared.quote);

      const gross = parseUnits(amount, 6);
      const allowance = await publicClient.readContract({
        address: tokenAddress, abi: erc20Abi, functionName: "allowance", args: [address, routerAddress],
      });
      if (allowance < gross) {
        setStep("approving");
        const approvalHash = await writeContractAsync({
          address: tokenAddress, abi: erc20Abi, functionName: "approve",
          args: [routerAddress, gross], chainId: typedChainId,
        });
        const approvalReceipt = await publicClient.waitForTransactionReceipt({ hash: approvalHash });
        if (approvalReceipt.status !== "success") throw new Error("Token approval failed on-chain.");
      }

      setStep("paying");
      sentHash = await writeContractAsync({
        address: routerAddress, abi: routerAbi, functionName: "pay",
        args: [prepared.paymentId, gross], chainId: typedChainId,
      });
      setSubmittedHash(sentHash);
      setStep("confirming");
      await confirmSubmittedPayment(prepared.paymentId, sentHash);
    } catch (e) {
      const message = (e as { shortMessage?: string }).shortMessage || (e as Error).message || "Payment failed.";
      setError(message);
      if (sentHash) {
        setSubmittedHash(sentHash);
        setStep("confirming");
      } else {
        setStep("idle");
      }
    }
  }

  async function retryVerification() {
    if (!paymentId || !submittedHash) return;
    await confirmSubmittedPayment(paymentId, submittedHash);
  }

  const statusLabel: Record<Step, string> = {
    idle: "Review and pay",
    preparing: "Preparing secure payment…",
    approving: "Approve token in your wallet…",
    paying: "Confirm payment in your wallet…",
    confirming: "Verifying your payment…",
  };

  if (loadingLink) return <div className="mx-auto max-w-xl animate-pulse rounded-3xl border border-line bg-white p-8"><div className="h-5 w-40 rounded bg-paper" /><div className="mt-5 h-10 rounded bg-paper" /><div className="mt-3 h-24 rounded bg-paper" /></div>;
  if (!link) return <div className="mx-auto max-w-xl rounded-3xl border border-line bg-white p-8"><h1 className="text-xl font-semibold">Payment link unavailable</h1><p className="mt-2 text-sm text-muted">{error || "This link may have expired or been disabled."}</p></div>;

  const recipientRail = NETWORKS[link.mobile_network]?.label ?? link.mobile_network;

  return (
    <div className="mx-auto grid max-w-5xl gap-6 lg:grid-cols-[1fr_390px]">
      <section className="space-y-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-signal">Secure checkout</p>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">Send money to {link.recipient_name}</h1>
          <p className="mt-2 text-sm text-muted">Your recipient receives local currency through {recipientRail}.</p>
        </div>

        <div className="rounded-3xl border border-line bg-white p-5 shadow-sm sm:p-7">
          <label className="block text-sm font-medium" htmlFor="send-amount">You send</label>
          <div className="mt-2 flex items-center gap-3 rounded-2xl border border-line bg-paper px-4 py-3">
            <input id="send-amount" inputMode="decimal" autoComplete="off" value={amount}
              onChange={(e) => setAmount(e.target.value)} disabled={busy}
              className="min-w-0 flex-1 bg-transparent text-3xl font-semibold outline-none" />
            <span className="rounded-xl bg-white px-3 py-2 text-sm font-semibold">{selectedChain?.symbol ?? "Token"}</span>
          </div>
          {!amountValid && <p className="mt-2 text-xs text-bad">Enter an amount greater than zero, up to 10,000, with no more than 6 decimals.</p>}

          <div className="mt-6">
            <label className="block text-sm font-medium" htmlFor="source-chain">Pay from network</label>
            <select id="source-chain" className="field mt-2" value={selectedChainId}
              disabled={busy} onChange={(e) => setSelectedChainId(Number(e.target.value))}>
              {CROP_PAYMENT_CHAINS.map((chain) => (
                <option key={chain.id} value={chain.id} disabled={!chain.enabled}>
                  {chain.name}{chain.enabled ? "" : " — configure token + router first"}
                </option>
              ))}
            </select>
            {selectedChain?.enabled ? (
              <p className="mt-2 text-xs text-muted">Payment is verified on {selectedChain.name}. The network must match your connected wallet.</p>
            ) : (
              <p className="mt-2 text-xs text-warn">{selectedChain?.reason || "This network is not configured for payment yet."}</p>
            )}
            <p className="mt-2 text-xs text-muted">Solana wallet payments are not enabled in this release. We will not accept a Solana wallet and pretend it paid an EVM contract.</p>
          </div>
        </div>

        <div className="rounded-3xl border border-line bg-white p-5 sm:p-7">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-semibold">Payment breakdown</h2>
            <span className="rounded-full bg-paper px-3 py-1 text-xs text-muted">Quote preview</span>
          </div>
          <dl className="mt-4 space-y-3 text-sm">
            <div className="flex justify-between gap-4"><dt className="text-muted">Platform fee estimate</dt><dd className="font-medium">{fee.toFixed(4)} {selectedChain?.symbol ?? "token"}</dd></div>
            <div className="flex justify-between gap-4"><dt className="text-muted">Exchange rate</dt><dd className="font-medium">{quote ? `1 ${selectedChain?.symbol ?? "token"} = ${quote.rate.toLocaleString()} ${link.currency}` : "Loading…"}</dd></div>
            <div className="flex justify-between gap-4 border-t border-line pt-4"><dt className="font-medium">Recipient receives (estimate)</dt><dd className="text-lg font-semibold text-signal">{quote ? `${fiat.toLocaleString()} ${link.currency}` : "—"}</dd></div>
          </dl>
          {quote?.isMock && <p className="mt-4 rounded-xl bg-amber-50 p-3 text-xs leading-5 text-amber-900">Demo exchange rate only. This is not a live market quote and must not be used for a real payout.</p>}
          <p className="mt-4 rounded-xl bg-paper p-3 text-xs leading-5 text-muted">Network gas is paid separately by the sender. This mock quote does not include live payout-provider charges or a live FX spread.</p>
          {quoteError && <p role="alert" className="mt-3 text-sm text-bad">{quoteError}</p>}
        </div>
      </section>

      <aside className="space-y-4">
        <div className="rounded-3xl bg-ink p-5 text-white shadow-lg sm:p-6">
          <p className="text-sm text-white/65">Recipient gets</p>
          <p className="mt-2 text-3xl font-semibold">{quote ? fiat.toLocaleString() : "—"} <span className="text-base font-medium">{link.currency}</span></p>
          <p className="mt-2 text-sm text-white/65">{recipientRail}</p>
          <div className="my-6 h-px bg-white/15" />
          <div className="space-y-3 text-sm">
            <div className="flex justify-between"><span className="text-white/65">Sender</span><span>{amountValid ? amount : "—"} {selectedChain?.symbol}</span></div>
            <div className="flex justify-between"><span className="text-white/65">Network</span><span>{selectedChain?.name ?? "Not selected"}</span></div>
            <div className="flex justify-between"><span className="text-white/65">Payment status</span><span>{busy ? statusLabel[step] : "Awaiting payment"}</span></div>
          </div>
        </div>

        <div className="rounded-3xl border border-line bg-white p-5">
          {!isConnected ? (
            <div className="space-y-3"><p className="text-sm font-medium">Connect your wallet to continue.</p><ConnectButton /></div>
          ) : wrongNetwork ? (
            <div className="space-y-3"><p className="text-sm text-muted">Your wallet is on a different network.</p>
              <button className="btn w-full" onClick={() => switchChainAsync({ chainId: typedChainId })}>Switch to {selectedChain?.name}</button></div>
          ) : (
            <div className="space-y-3">
              <p className="text-xs text-muted">Connected wallet</p>
              <p className="break-all text-sm font-medium">{address}</p>
              <p className="text-xs text-muted">Available balance: {balance === undefined ? "Loading…" : `${formatUnits(balance, 6)} ${selectedChain?.symbol}`}</p>
              {lowBalance && <p className="text-xs text-bad">Insufficient token balance on this network.</p>}
              {submittedHash && <p className="break-all text-xs text-muted">Transaction submitted: {submittedHash}</p>}
              {step === "confirming" && submittedHash ? (
                <button className="btn w-full" disabled={verifying} onClick={retryVerification}>{verifying ? "Checking transaction…" : "Retry payment verification"}</button>
              ) : (
                <button className="btn w-full" disabled={busy || !chainReady || !amountValid || !quote || Boolean(quoteError) || lowBalance || feeBps === undefined}
                  onClick={pay}>{statusLabel[step]}</button>
              )}
            </div>
          )}
          {error && <p role="alert" className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-bad">{error}</p>}
          <p className="mt-4 text-xs leading-5 text-muted">Test environment only. Mobile-money payout is simulated unless a verified provider integration is explicitly enabled. Never submit real funds.</p>
        </div>
      </aside>
    </div>
  );
}
