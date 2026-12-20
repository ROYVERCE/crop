import { admin, audit } from "./supabase/admin";
import { decryptPhone } from "./crypto";
import { getPayoutProvider } from "./payout";
import type { PayoutStatus } from "./payout/types";

const map = (status: PayoutStatus) =>
  status === "completed" ? "completed" : status === "failed" ? "failed" : "pending";

/**
 * The transaction is atomically claimed before payout work starts.
 * A durable idempotency record is written BEFORE the provider is called.
 * Ambiguous provider outcomes go to needs_review; never blindly create a second payout.
 */
export async function runSettlement(txId: string) {
  const db = admin();
  const { data: tx, error: claimError } = await db.from("transactions")
    .update({ payout_status: "queued" })
    .eq("id", txId).eq("payout_status", "not_started").eq("onchain_status", "confirmed")
    .select("*").maybeSingle();

  if (claimError) {
    await audit("system", "payout_claim_failed", "transaction", txId, { message: claimError.message });
    return { skipped: false, status: "needs_review" as const };
  }
  if (!tx) return { skipped: true };

  let provider;
  try {
    provider = getPayoutProvider();
  } catch (error) {
    await db.from("transactions").update({ payout_status: "needs_review" }).eq("id", tx.id);
    await audit("system", "payout_provider_unavailable", "transaction", tx.id, { message: (error as Error).message });
    return { skipped: false, status: "needs_review" as const };
  }

  const { data: link, error: linkError } = await db.from("payment_links")
    .select("recipient_name,mobile_network,encrypted_phone_number")
    .eq("id", tx.link_id).maybeSingle();
  if (linkError || !link) {
    await db.from("transactions").update({ payout_status: "needs_review" }).eq("id", tx.id);
    await audit("system", "payout_recipient_unavailable", "transaction", tx.id);
    return { skipped: false, status: "needs_review" as const };
  }

  let phoneNumber: string;
  try {
    phoneNumber = decryptPhone(link.encrypted_phone_number);
  } catch (error) {
    await db.from("transactions").update({ payout_status: "needs_review" }).eq("id", tx.id);
    await audit("system", "payout_phone_decryption_failed", "transaction", tx.id, { message: (error as Error).message });
    return { skipped: false, status: "needs_review" as const };
  }

  // Reserve a durable provider/idempotency record before crossing the network boundary.
  const { data: settlement, error: reserveError } = await db.from("settlements").insert({
    transaction_id: tx.id,
    provider: provider.name,
    provider_reference: null,
    idempotency_key: tx.id,
    amount: tx.fiat_amount,
    currency: tx.currency,
    status: "pending",
  }).select("id").single();

  if (reserveError || !settlement) {
    await db.from("transactions").update({ payout_status: "needs_review" }).eq("id", tx.id);
    await audit("system", "payout_reservation_failed", "transaction", tx.id, { message: reserveError?.message });
    return { skipped: false, status: "needs_review" as const };
  }

  try {
    const result = await provider.createPayout({
      idempotencyKey: tx.id,
      amount: Number(tx.fiat_amount),
      currency: tx.currency,
      network: link.mobile_network,
      phoneNumber,
      recipientName: link.recipient_name,
    });

    const status = map(result.status);
    const { error: settlementError } = await db.from("settlements").update({
      provider_reference: result.providerReference,
      status,
    }).eq("id", settlement.id);
    if (settlementError) throw new Error("Provider accepted payout but CROP could not save its reference.");

    const { error: transactionUpdateError } = await db.from("transactions").update({
      payout_status: status,
      provider_reference: result.providerReference,
    }).eq("id", tx.id);
    if (transactionUpdateError) {
      await db.from("transactions").update({ payout_status: "needs_review" }).eq("id", tx.id);
      await audit("system", "payout_reference_saved_transaction_update_failed", "transaction", tx.id, { message: transactionUpdateError.message });
      return { skipped: false, status: "needs_review" as const };
    }
    await audit("system", "payout_created", "transaction", tx.id, {
      provider: provider.name,
      simulated: result.simulated,
      status,
    });
    return { skipped: false, status, simulated: result.simulated };
  } catch (error) {
    // The provider may have accepted the request before a timeout. Keep its idempotency key.
    await db.from("settlements").update({ status: "needs_review" }).eq("id", settlement.id);
    await db.from("transactions").update({ payout_status: "needs_review" }).eq("id", tx.id);
    await audit("system", "payout_error", "transaction", tx.id, { message: (error as Error).message });
    return { skipped: false, status: "needs_review" as const };
  }
}
