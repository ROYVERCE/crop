import { MockPayoutProvider } from "./mock";
import type { PayoutProvider } from "./types";
export function getPayoutProvider(name = process.env.PAYOUT_PROVIDER ?? "mock"): PayoutProvider {
  if (name === "mock") return new MockPayoutProvider();
  // Real adapters are added only after reading each provider's official API docs + sandbox credentials.
  throw new Error(`Payout provider "${name}" is not implemented yet. Use PAYOUT_PROVIDER=mock.`);
}
