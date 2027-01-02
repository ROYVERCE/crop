import { describe, expect, it } from "vitest";
import { canRefer, newReferralCode, REFERRAL_CODE } from "./referral";
const now = Date.parse("2027-01-10T00:00:00Z");
describe("referrals", () => {
  it("creates valid codes", () => { expect(newReferralCode()).toMatch(REFERRAL_CODE); });
  it("accepts a new friend", () => { expect(canRefer("a", "b", "2027-01-09T00:00:00Z", now)).toBe(true); });
  it("rejects self-referral", () => { expect(canRefer("a", "a", "2027-01-09T00:00:00Z", now)).toBe(false); });
  it("rejects old accounts", () => { expect(canRefer("a", "b", "2026-12-01T00:00:00Z", now)).toBe(false); });
});
