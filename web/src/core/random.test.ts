import { describe, expect, it, vi } from "vitest";
import { KnapsackError } from "./errors";
import { randomBelow } from "./random";

describe("CSPRNG randomBelow", () => {
  it("uses crypto.getRandomValues and performs rejection sampling without modulo bias", () => {
    const sequence = [0xff, 0x05, 0x03]; // for n=6, topMask=7: 0xff&7=7 (reject!), 0x05&7=5 (accept!)
    let idx = 0;
    const spy = vi.spyOn(globalThis.crypto, "getRandomValues").mockImplementation((arr) => {
      const view = arr as Uint8Array;
      view[0] = sequence[idx++] ?? 0;
      return arr;
    });

    try {
      const val = randomBelow(6n);
      expect(val).toBe(5n);
      expect(spy).toHaveBeenCalledTimes(2);
    } finally {
      spy.mockRestore();
    }
  });

  it("handles n=1 and rejects non-positive bounds", () => {
    expect(randomBelow(1n)).toBe(0n);
    expect(() => randomBelow(0n)).toThrowError(KnapsackError);
    expect(() => randomBelow(-5n)).toThrowError(KnapsackError);
  });

  it("produces values strictly in [0, n) for large BigInt bounds", () => {
    const bound = (1n << 80n) + 12345n;
    for (let i = 0; i < 20; i++) {
      const r = randomBelow(bound);
      expect(r >= 0n && r < bound).toBe(true);
    }
  });
});
