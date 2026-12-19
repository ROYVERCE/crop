import { describe, expect, it } from "vitest";
import { createLinkSchema, prepareSchema, NETWORKS } from "./validation";

describe("HaloPesa Tanzania destination", () => {
  it("is listed as a TZS mobile-money destination", () => {
    expect(NETWORKS.halopesa_tz).toMatchObject({
      country: "TZ",
      currency: "TZS",
      prefix: "255",
    });
  });

  it("accepts a valid Tanzanian HaloPesa number", () => {
    const result = createLinkSchema.safeParse({
      recipientName: "Test Recipient",
      network: "halopesa_tz",
      phone: "+255712345678",
    });
    expect(result.success).toBe(true);
  });

  it("normalizes spaces and hyphens in phone numbers", () => {
    const result = createLinkSchema.safeParse({
      recipientName: "Test Recipient",
      network: "halopesa_tz",
      phone: "+255 712-345-678",
    });
    expect(result.success).toBe(true);
    if (result.success) expect(result.data.phone).toBe("+255712345678");
  });

  it("rejects a number with the wrong country prefix", () => {
    const result = createLinkSchema.safeParse({
      recipientName: "Test Recipient",
      network: "halopesa_tz",
      phone: "+254712345678",
    });
    expect(result.success).toBe(false);
  });
});

describe("chain-bound payment preparation", () => {
  const valid = {
    slug: "0123456789abcdef",
    usdcAmount: 12.5,
    chainId: 43113,
    senderWallet: "0x1111111111111111111111111111111111111111",
  };

  it.each([43113, 80002, 97])("accepts configured EVM test chain %i", (chainId) => {
    expect(prepareSchema.safeParse({ ...valid, chainId }).success).toBe(true);
  });

  it("rejects an unsupported chain ID", () => {
    expect(prepareSchema.safeParse({ ...valid, chainId: 1 }).success).toBe(false);
  });

  it("rejects a missing or malformed sender wallet", () => {
    expect(prepareSchema.safeParse({ ...valid, senderWallet: "not-a-wallet" }).success).toBe(false);
  });

  it("rejects an amount that is not positive", () => {
    expect(prepareSchema.safeParse({ ...valid, usdcAmount: 0 }).success).toBe(false);
  });
});
