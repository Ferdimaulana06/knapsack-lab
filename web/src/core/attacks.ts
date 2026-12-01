import { KnapsackError } from "./errors";
import { LIMITS } from "./limits";
import { gcd, mod, modInverse } from "./modmath";
import * as subsetSum from "./subset-sum";
import { isSuperincreasing } from "./superincreasing";
import type { Trace } from "./trace";

export interface EquivalentKey {
  q: bigint;
  r: bigint;
  w: bigint[];
}

export interface EquivalentKeyOptions {
  budget?: bigint;
  onProgress?: (done: bigint, total: bigint) => void;
}

/** Recover plaintext bitstrings by brute forcing Subset Sum on publicKey. */
export function bruteForceDecrypt(
  publicKey: readonly bigint[],
  ciphertext: bigint,
  maxN: number = LIMITS.MAX_BRUTE_FORCE_N,
): Trace<string[]> {
  if (publicKey.length > maxN) {
    throw new KnapsackError(
      "INPUT_TOO_LARGE",
      `Public key length ${publicKey.length} exceeds brute-force limit ${maxN}.`,
    );
  }
  const res = subsetSum.bruteForce(publicKey, ciphertext);
  return {
    steps: res.steps.map((s) => ({ ...s, phase: "attack" })),
    result: res.result.choiceBits,
    stats: res.stats,
  };
}

/** Recover plaintext bitstrings using Meet-in-the-Middle. */
export function mitmDecrypt(
  publicKey: readonly bigint[],
  ciphertext: bigint,
  maxN: number = LIMITS.MAX_MITM_N,
): Trace<string[]> {
  if (publicKey.length > maxN) {
    throw new KnapsackError(
      "INPUT_TOO_LARGE",
      `Public key length ${publicKey.length} exceeds MITM limit ${maxN}.`,
    );
  }
  const res = subsetSum.meetInTheMiddle(publicKey, ciphertext);
  return {
    steps: res.steps.map((s) => ({ ...s, phase: "attack" })),
    result: res.result.choiceBits,
    stats: res.stats,
  };
}

/**
 * Find all (q', r', w') with max(B) < q' < qMax, gcd(r', q') = 1,
 * w'_i = r'^-1 * b_i mod q', where sorted(w') is superincreasing and sum(w') < q'.
 */
export function findEquivalentKeys(
  publicKey: readonly bigint[],
  qMax: bigint = LIMITS.DEFAULT_EQUIV_Q_MAX,
  options: EquivalentKeyOptions = {},
): Trace<EquivalentKey[]> {
  if (qMax > LIMITS.MAX_EQUIV_Q_MAX) {
    throw new KnapsackError(
      "INPUT_TOO_LARGE",
      `qMax ${qMax} exceeds limit ${LIMITS.MAX_EQUIV_Q_MAX}.`,
    );
  }
  if (publicKey.length === 0) {
    return { steps: [], result: [], stats: { operations: 0n } };
  }

  let maxB = publicKey[0]!;
  for (const b of publicKey) {
    if (b > maxB) maxB = b;
  }

  const startQ = maxB + 1n;
  const totalQ = qMax > startQ ? qMax - startQ : 0n;
  const results: EquivalentKey[] = [];
  let ops = 0n;

  for (let qPrime = startQ; qPrime < qMax; qPrime++) {
    if (options.onProgress && (qPrime - startQ) % 50n === 0n) {
      options.onProgress(qPrime - startQ, totalQ);
    }
    for (let rPrime = 1n; rPrime < qPrime; rPrime++) {
      ops += 1n;
      if (options.budget !== undefined && ops > options.budget) {
        throw new KnapsackError("INPUT_TOO_LARGE", "Equivalent-key search exceeded step budget.");
      }
      if (gcd(rPrime, qPrime) !== 1n) {
        continue;
      }
      const rInv = modInverse(rPrime, qPrime);
      const wPrime = new Array<bigint>(publicKey.length);
      let sumW = 0n;
      for (let i = 0; i < publicKey.length; i++) {
        const wi = mod(rInv * publicKey[i]!, qPrime);
        wPrime[i] = wi;
        sumW += wi;
      }
      if (sumW < qPrime) {
        const sortedW = [...wPrime].sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
        if (isSuperincreasing(sortedW)) {
          results.push({ q: qPrime, r: rPrime, w: wPrime });
        }
      }
    }
  }

  if (options.onProgress) {
    options.onProgress(totalQ, totalQ);
  }

  return {
    steps: [
      {
        id: "attack.equiv.done",
        phase: "attack",
        state: { qMax, foundCount: results.length },
      },
    ],
    result: results,
    stats: { operations: ops },
  };
}

/** Compute Lagarias-Odlyzko knapsack density: n / log2(max(B)). */
export function density(publicKey: readonly bigint[]): number {
  if (publicKey.length === 0) {
    throw new KnapsackError("INPUT_TOO_LARGE", "Public key cannot be empty.");
  }
  let maxB = publicKey[0]!;
  for (const b of publicKey) {
    if (b > maxB) maxB = b;
  }
  if (maxB <= 1n) {
    throw new KnapsackError("INPUT_TOO_LARGE", "max(publicKey) must be > 1 for density.");
  }
  // Safe bit-length + top-bits log2 for arbitrarily large BigInt
  const bitLen = maxB.toString(2).length;
  const shift = Math.max(0, bitLen - 53);
  const top = Number(maxB >> BigInt(shift));
  const log2Max = Math.log2(top) + shift;
  return publicKey.length / log2Max;
}
