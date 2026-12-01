import { KnapsackError } from "../core/errors";
import { LIMITS } from "../core/limits";

export interface SubsetSumCostPoint {
  n: number;
  bruteForceOps: bigint;
  mitmOps: bigint;
}

/** Compute theoretical operation counts for Brute Force vs MITM at length n. */
export function computeSubsetSumScaling(n: number): SubsetSumCostPoint {
  if (!Number.isInteger(n) || n < 1 || n > LIMITS.MAX_BRUTE_FORCE_N) {
    throw new KnapsackError("INPUT_TOO_LARGE", `n harus antara 1 dan ${LIMITS.MAX_BRUTE_FORCE_N}.`);
  }
  const half = Math.floor(n / 2);
  const rest = n - half;
  return {
    n,
    bruteForceOps: 1n << BigInt(n),
    mitmOps: (1n << BigInt(half)) + (1n << BigInt(rest)),
  };
}
