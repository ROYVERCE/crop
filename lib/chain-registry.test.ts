import { describe, expect, it } from "vitest";
import { CROP_CHAIN_REGISTRY, CROP_EVM_TEST_CHAINS } from "./chain-registry";

describe("CROP chain registry", () => {
  it("exposes the selected EVM test networks", () => {
    expect(CROP_EVM_TEST_CHAINS.map((chain) => chain.id)).toEqual([43113, 80002, 97]);
  });

  it("keeps only Fuji payment-enabled until chain-specific contracts exist", () => {
    expect(CROP_CHAIN_REGISTRY.avalancheFuji.paymentEnabled).toBe(true);
    expect(CROP_CHAIN_REGISTRY.polygonAmoy.paymentEnabled).toBe(false);
    expect(CROP_CHAIN_REGISTRY.bnbTestnet.paymentEnabled).toBe(false);
    expect(CROP_CHAIN_REGISTRY.solanaDevnet.paymentEnabled).toBe(false);
  });

  it("uses separate namespaces for EVM and Solana", () => {
    expect(CROP_CHAIN_REGISTRY.avalancheFuji.namespace).toBe("eip155");
    expect(CROP_CHAIN_REGISTRY.solanaDevnet.namespace).toBe("solana");
  });
});
