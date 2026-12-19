import { describe, expect, it } from "vitest";
import { createLinkSchema, NETWORKS } from "./validation";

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

  it("rejects a number with the wrong country prefix", () => {
    const result = createLinkSchema.safeParse({
      recipientName: "Test Recipient",
      network: "halopesa_tz",
      phone: "+254712345678",
    });
    expect(result.success).toBe(false);
  });
});
