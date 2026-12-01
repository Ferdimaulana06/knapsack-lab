import { KnapsackError } from "../core/errors";
import { LIMITS } from "../core/limits";
import { isSuperincreasing } from "../core/superincreasing";
import type { Step, Trace } from "../core/trace";

export function parseSequenceInput(raw: string): bigint[] {
  const tokens = raw
    .split(",")
    .map((t) => t.trim())
    .filter((t) => t.length > 0);

  if (tokens.length === 0) {
    throw new KnapsackError("INPUT_TOO_LARGE", "Masukkan minimal satu bilangan bulat positif.");
  }
  if (tokens.length > LIMITS.MAX_CTF_ELEMENTS) {
    throw new KnapsackError(
      "INPUT_TOO_LARGE",
      `Jumlah elemen melebihi batas ${LIMITS.MAX_CTF_ELEMENTS}.`,
    );
  }

  return tokens.map((tok) => {
    if (!/^\d+$/.test(tok)) {
      throw new KnapsackError("INVALID_BITS", `Nilai "${tok}" bukan bilangan bulat non-negatif.`);
    }
    if (tok.length > LIMITS.MAX_CTF_DIGITS) {
      throw new KnapsackError(
        "INPUT_TOO_LARGE",
        `Panjang angka melebihi ${LIMITS.MAX_CTF_DIGITS} digit.`,
      );
    }
    return BigInt(tok);
  });
}

export function parseTargetInput(raw: string): bigint {
  const trimmed = raw.trim();
  if (!/^\d+$/.test(trimmed)) {
    throw new KnapsackError(
      "INVALID_CIPHERTEXT",
      "Target S harus berupa bilangan bulat non-negatif.",
    );
  }
  if (trimmed.length > LIMITS.MAX_CTF_DIGITS) {
    throw new KnapsackError("INPUT_TOO_LARGE", `Target melebihi ${LIMITS.MAX_CTF_DIGITS} digit.`);
  }
  return BigInt(trimmed);
}

export interface ExploreGreedyResult {
  trace: Trace<string>;
  isStrictSuperincreasing: boolean;
  failed: boolean;
  remaining: bigint;
}

/** Run greedy from right to left even on non-superincreasing sequences (Mode Eksplor). */
export function runGreedyExplore(seq: readonly bigint[], target: bigint): ExploreGreedyResult {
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
    steps.push({
      id: `explore.greedy.${i}`,
      phase: "solve",
      state: {
        index: i,
        element,
        remainingBefore,
        taken,
        remainingAfter: remaining,
      },
      highlight: { indices: [i], label: taken ? "taken" : "skipped" },
    });
  }

  return {
    trace: { steps, result: bits.join(""), stats: { operations: ops } },
    isStrictSuperincreasing: isSuperincreasing(seq),
    failed: remaining !== 0n,
    remaining,
  };
}
