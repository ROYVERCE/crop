import { admin, audit } from "./supabase/admin";
import { decryptPhone } from "./crypto";
import { getPayoutProvider } from "./payout";
import type { PayoutStatus } from "./payout/types";

const map = (s: PayoutStatus) => (s === "completed" ? "completed" : s === "failed" ? "failed" : "pending");

/** Idempotent: only one caller can move a tx from not_started -> queued. */
export async function runSettlement(txId: string) {
  const db = admin();
  const { data: tx } = await db.from("transactions").update({ payout_status: "queued" })
    .eq("id", txId).eq("payout_status", "not_started").eq("onchain_status", "confirmed").select("*").maybeSingle();
  if (!tx) return { skipped: true };

  const { data: link } = await db.from("payment_links").select("*").eq("id", tx.link_id).single();
  const provider = getPayoutProvider();
  try {
    const res = await provider.createPayout({
      idempotencyKey: tx.id, amount: Number(tx.fiat_amount), currency: tx.currency, network: link!.mobile_network,
      phoneNumber: decryptPhone(link!.encrypted_phone_number), recipientName: link!.recipient_name,
    });
    await db.from("settlements").insert({ transaction_id: tx.id, provider: provider.name, provider_reference: res.providerReference,
      amount: tx.fiat_amount, currency: tx.currency, status: map(res.status) });
    await db.from("transactions").update({ payout_status: map(res.status), provider_reference: res.providerReference }).eq("id", tx.id);
    await audit("system", "payout_created", "transaction", tx.id, { provider: provider.name, simulated: res.simulated });
    return { skipped: false, status: res.status };
  } catch (e) {
    // Ambiguous outcome: never auto-retry blind. Flag for review; resolve via provider status check.
    await db.from("transactions").update({ payout_status: "needs_review" }).eq("id", tx.id);
    await audit("system", "payout_error", "transaction", tx.id, { message: (e as Error).message });
    return { skipped: false, status: "needs_review" as const };
  }
}
