import { createHmac, timingSafeEqual } from "node:crypto";
import type { PayoutProvider, PayoutRequest, PayoutResult, PayoutStatus } from "./types";

/** SIMULATED payouts only. No money moves. Outcome is set by MOCK_PAYOUT_OUTCOME. */
export const MOCK_WEBHOOK_SECRET = process.env.MOCK_WEBHOOK_SECRET ?? "mock-dev-secret";
const store = new Map<string, PayoutStatus>(); // dev-only in-memory state

export class MockPayoutProvider implements PayoutProvider {
  readonly name = "mock";
  getSupportedNetworks() {
    return ["mpesa_tz", "airtel_tz", "mixx_tz", "halopesa_tz", "mpesa_ke"];
  }

  async createPayout(req: PayoutRequest): Promise<PayoutResult> {
    const ref = `mock_${req.idempotencyKey}`; // deterministic => idempotent
    if (!store.has(ref)) {
      const o = process.env.MOCK_PAYOUT_OUTCOME ?? "success";
      store.set(ref, o === "fail" ? "failed" : o === "pending" ? "pending" : "completed");
    }
    return { providerReference: ref, status: store.get(ref)!, simulated: true };
  }
  async getPayoutStatus(ref: string) { return store.get(ref) ?? "unknown"; }

  async verifyWebhook(rawBody: string, headers: Record<string, string>) {
    const expected = createHmac("sha256", MOCK_WEBHOOK_SECRET).update(rawBody).digest("hex");
    const got = headers["x-mock-signature"] ?? "";
    if (got.length !== expected.length || !timingSafeEqual(Buffer.from(got), Buffer.from(expected)))
      throw new Error("Invalid webhook signature");
    const b = JSON.parse(rawBody);
    return { eventId: String(b.eventId), providerReference: String(b.providerReference), status: b.status as PayoutStatus };
  }
}
