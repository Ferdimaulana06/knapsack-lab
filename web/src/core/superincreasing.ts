import { KnapsackError } from "./errors";
import { LIMITS } from "./limits";
import { randomBelow } from "./random";
import type { Step, Trace } from "./trace";

export interface SuperincreasingStepState {
  index: number;
  element: bigint;
  remainingBefore: bigint;
  taken: boolean;
  remainingAfter: bigint;
}

/** Return true if seq is non-empty, positive, and strictly superincreasing. */
export function isSuperincreasing(seq: readonly bigint[]): boolean {
  if (seq.length === 0) {
    return false;
  }
  let runningSum = 0n;
  for (const val of seq) {
    if (val <= 0n || val <= runningSum) {
      return false;
    }
    runningSum += val;
  }
  return true;
}

/** Generate a random strictly superincreasing sequence of length n. */
export function generate(n: number, bits = 8): bigint[] {
  if (!Number.isInteger(n) || n <= 0 || n > LIMITS.MAX_CTF_ELEMENTS) {
    throw new KnapsackError(
      "INPUT_TOO_LARGE",
      `n must be between 1 and ${LIMITS.MAX_CTF_ELEMENTS}.`,
    );
  }
  if (!Number.isInteger(bits) || bits <= 0 || bits > 128) {
    throw new KnapsackError("INPUT_TOO_LARGE", "bits must be between 1 and 128.");
  }

  const seq: bigint[] = [];
  let runningSum = 0n;
  const span = 1n << BigInt(bits);

  for (let i = 0; i < n; i++) {
    const step = randomBelow(span) + 1n;
    const val = runningSum + step;
    seq.push(val);
    runningSum += val;
  }
  return seq;
}

/** Solve Subset Sum on a superincreasing sequence via greedy from largest to smallest. */
export function solve(seq: readonly bigint[], target: bigint): Trace<string> {
  if (!isSuperincreasing(seq)) {
    throw new KnapsackError("NOT_SUPERINCREASING", "Sequence is not strictly superincreasing.");
  }
  if (target < 0n) {
    throw new KnapsackError("INVALID_CIPHERTEXT", "Target cannot be negative.");
  }

  const n = seq.length;
  const bits = new Array<string>(n).fill("0");
  let remaining = target;
  const steps: Step[] = [];
  let ops = 0n;

  for (let i = n - 1; i >= 0; i--) {
    ops += 1n;
    const element = seq[i]!;
    const remainingBefore = remaining;
    const taken = element <= remaining;
    if (taken) {
      bits[i] = "1";
      remaining -= element;
    }
    const state: Readonly<SuperincreasingStepState> = {
      index: i,
      element,
      remainingBefore,
      taken,
      remainingAfter: remaining,
    };
    steps.push({
      id: `solve.greedy.${i}`,
      phase: "solve",
      state,
      highlight: { indices: [i], label: taken ? "taken" : "skipped" },
      math: {
        templateKey: taken ? "greedy.take" : "greedy.skip",
        values: {
          element,
          remainingBefore,
          remainingAfter: remaining,
        },
      },
      noteKey: taken ? "superincreasing.take" : "superincreasing.skip",
    });
  }

  if (remaining !== 0n) {
    throw new KnapsackError("INVALID_CIPHERTEXT", "Target cannot be formed by this sequence.");
  }

  return {
    steps,
    result: bits.join(""),
    stats: { operations: ops },
  };
}
