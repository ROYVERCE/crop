import { describe, expect, it } from "vitest";
import { maxInput, problem, quote } from "./convert";
const base = { rate: 2500n, balance: 1_000_000n, pool: 10_000_000_000n, gas: 1n, buying: true };
describe("test conversion", () => {
  it("quotes 1 USDC as 2,500 cTZS", () => { expect(quote(1_000_000n, 2500n, true).out).toBe(2_500_000_000n); });
  it("keeps the remainder when selling", () => { expect(quote(5001n, 2500n, false)).toEqual({ out: 2n, spend: 5000n }); });
  it("limits max to pool liquidity", () => { expect(maxInput(1_000_000n, 250_000_000n, 2500n, true)).toBe(100_000n); });
  it("reports an empty pool", () => { expect(problem({ ...base, units: 1_000_000n, pool: 0n })).toContain("pool"); });
  it("reports missing gas", () => { expect(problem({ ...base, units: 1n, gas: 0n })).toContain("AVAX"); });
  it("allows a funded conversion", () => { expect(problem({ ...base, units: 1_000_000n })).toBe(""); });
});
