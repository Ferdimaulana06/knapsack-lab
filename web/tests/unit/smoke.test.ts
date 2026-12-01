import { describe, expect, it } from "vitest";

describe("web scaffold smoke test", () => {
  it("supports BigInt arithmetic", () => {
    const a = 12345678901234567891n;
    const b = 99999999999999999989n;
    expect(a + b).toBe(112345678901234567880n);
  });
});
