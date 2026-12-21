export interface FxQuote {
  sourceCurrency: string; targetCurrency: "TZS" | "KES";
  rate: number; provider: string; isMock: boolean;
  createdAt: string; expiresAt: string;
}
export interface FxProvider { name: string; getRate(target: "TZS" | "KES"): Promise<{ rate: number; isMock: boolean }> }

const QUOTE_TTL_MS = 60_000;

/** MOCK ONLY: clearly-labelled development rates. NOT market rates. */
const mockProvider: FxProvider = {
  name: "mock",
  async getRate(t) { return { rate: t === "TZS" ? Number(process.env.MOCK_RATE_TZS ?? 2500) : Number(process.env.MOCK_RATE_KES ?? 129), isMock: true }; },
};

export function getFxProvider(): FxProvider {
  const p = process.env.FX_PROVIDER ?? "mock";
  if (p === "mock") return mockProvider;
  throw new Error(`FX provider "${p}" is not implemented. Add an adapter in lib/fx.`);
}

export async function createQuote(target: "TZS" | "KES", sourceCurrency = "USDC"): Promise<FxQuote> {
  const prov = getFxProvider();
  const { rate, isMock } = await prov.getRate(target);
  const now = Date.now();
  return { sourceCurrency, targetCurrency: target, rate, provider: prov.name, isMock,
    createdAt: new Date(now).toISOString(), expiresAt: new Date(now + QUOTE_TTL_MS).toISOString() };
}

export function assertQuoteValid(q: Pick<FxQuote, "expiresAt">, now = Date.now()) {
  if (new Date(q.expiresAt).getTime() <= now) throw new Error("FX quote expired");
}

/** netUsdc is the amount after the on-chain platform fee. Rounds fiat down to 2dp. */
export function computeFiat(netUsdc: number, rate: number) { return Math.floor(netUsdc * rate * 100) / 100; }
