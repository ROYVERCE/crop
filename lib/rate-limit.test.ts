import { describe, expect, it } from "vitest";
import { allow } from "./rate-limit";
describe("rate limit", () => {
  it("blocks after the limit and resets after the window", () => {
    expect(allow("a", 2, 1000, 0)).toBe(true);
    expect(allow("a", 2, 1000, 1)).toBe(true);
    expect(allow("a", 2, 1000, 2)).toBe(false);
    expect(allow("a", 2, 1000, 1001)).toBe(true);
  });
});
