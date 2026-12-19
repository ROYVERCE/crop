export type PayoutStatus = "pending" | "completed" | "failed" | "unknown";

export interface PayoutRequest {
  idempotencyKey: string;   // = transaction id; provider must dedupe on this
  amount: number;           // fiat, major units
  currency: "TZS" | "KES";
  network: string;
  phoneNumber: string;      // decrypted server-side only, never logged
  recipientName: string;
}
export interface PayoutResult { providerReference: string; status: PayoutStatus; simulated: boolean }

export interface PayoutProvider {
  readonly name: string;
  createPayout(req: PayoutRequest): Promise<PayoutResult>;
  getPayoutStatus(providerReference: string): Promise<PayoutStatus>;
  /** Returns parsed event if signature valid, otherwise throws. */
  verifyWebhook(rawBody: string, headers: Record<string, string>): Promise<{ eventId: string; providerReference: string; status: PayoutStatus }>;
  getSupportedNetworks(): string[];
}
