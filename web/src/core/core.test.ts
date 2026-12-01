import { describe, expect, it } from "vitest";
import * as attacks from "./attacks";
import { KnapsackError } from "./errors";
import * as knapsack01 from "./knapsack01";
import { LIMITS } from "./limits";
import * as merkleHellman from "./merkle-hellman";
import { modInverseTrace } from "./modmath";
import * as superincreasing from "./superincreasing";
import * as textcodec from "./textcodec";

const W_DEMO = [2n, 3n, 7n, 14n, 30n];
const Q_DEMO = 61n;
const R_DEMO = 17n;
const B_DEMO = [34n, 51n, 58n, 55n, 22n];

describe("core modules unit & property tests", () => {
  it("modInverseTrace produces valid steps and inverse", () => {
    const tr = modInverseTrace(17n, 61n);
    expect(tr.result).toBe(18n);
    expect(tr.stats.operations > 0n).toBe(true);
    expect(tr.steps.length).toBeGreaterThan(0);
  });

  it("Merkle-Hellman generateKeys round-trips random keys and textcodec UTF-8", () => {
    for (let trial = 0; trial < 5; trial++) {
      const { privateKey, q, r, publicKey } = merkleHellman.generateKeys(8, 6).result;
      const msg = "Kripto 2026!";
      const { ciphertexts, byteLength } = textcodec.encryptText(msg, publicKey);
      const recovered = textcodec.decryptText(ciphertexts, byteLength, privateKey, q, r);
      expect(recovered).toBe(msg);
    }
  });

  it("equivalent keys decrypt all 32 5-bit messages", () => {
    const eq = attacks.findEquivalentKeys(B_DEMO, 2000n).result;
    expect(eq.length).toBe(1623);

    for (const key of eq.slice(0, 15)) {
      const order = key.w
        .map((_, idx) => idx)
        .sort((a, b) => (key.w[a]! < key.w[b]! ? -1 : key.w[a]! > key.w[b]! ? 1 : 0));
      const wSorted = order.map((idx) => key.w[idx]!);

      for (let val = 0; val < 32; val++) {
        const msg = val.toString(2).padStart(5, "0");
        const c = merkleHellman.encryptBlock(msg, B_DEMO).result;
        const bitsSorted = merkleHellman.decryptBlock(c, wSorted, key.q, key.r).result.bits;
        const recovered = new Array<string>(5).fill("0");
        for (let pos = 0; pos < order.length; pos++) {
          recovered[order[pos]!] = bitsSorted[pos]!;
        }
        expect(recovered.join("")).toBe(msg);
      }
    }
  });

  it("knapsack01 DP matches bruteForce on seeded random instances and greedy heuristic can fail", () => {
    let seed = 42;
    const nextInt = (max: number) => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return (seed % max) + 1;
    };

    for (let t = 0; t < 20; t++) {
      const n = nextInt(6);
      const items = Array.from(
        { length: n },
        () => [BigInt(nextInt(10)), BigInt(nextInt(20))] as const,
      );
      const cap = BigInt(nextInt(20));
      const bf = knapsack01.bruteForce(items, cap).result;
      const dp = knapsack01.dp(items, cap).result;
      expect(dp.bestValue).toBe(bf.bestValue);
      expect(dp.solutions).toEqual(bf.solutions);
    }

    const counter = [
      [6n, 60n],
      [5n, 45n],
      [5n, 45n],
    ] as const;
    const g = knapsack01.greedyByRatio(counter, 10n).result;
    expect(g.heuristic).toBe(true);
    expect(g.bestValue).toBe(60n);
  });

  it("enforces LIMITS and throws INPUT_TOO_LARGE", () => {
    expect(() => textcodec.textToBits("a".repeat(LIMITS.MAX_TEXT_CHARS + 1))).toThrowError(
      KnapsackError,
    );
    expect(() => attacks.bruteForceDecrypt(new Array(25).fill(1n), 1n)).toThrowError(KnapsackError);
    expect(() => attacks.findEquivalentKeys(B_DEMO, 2000n, { budget: 10n })).toThrowError(
      KnapsackError,
    );
    expect(() => superincreasing.generate(0, 8)).toThrowError(KnapsackError);
  });

  it("computes density and reports progress during findEquivalentKeys", () => {
    const d = attacks.density(B_DEMO);
    expect(d).toBeGreaterThan(0.8);
    expect(d).toBeLessThan(0.9);

    let progressCalls = 0;
    attacks.findEquivalentKeys(B_DEMO, 150n, {
      onProgress: () => {
        progressCalls++;
      },
    });
    expect(progressCalls).toBeGreaterThan(0);

    // Ensure W_DEMO, Q_DEMO, R_DEMO validate cleanly
    merkleHellman.validateKey(W_DEMO, Q_DEMO, R_DEMO);
  });
});
