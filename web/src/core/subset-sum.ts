import { KnapsackError } from "./errors";
import { LIMITS } from "./limits";
import type { Trace } from "./trace";

export interface SubsetSumResult {
  choiceBits: string[];
  solutions: bigint[][];
}

function bitsToNumbers(numbers: readonly bigint[], bits: string): bigint[] {
  const out: bigint[] = [];
  for (let i = 0; i < numbers.length; i++) {
    if (bits[i] === "1") {
      out.push(numbers[i]!);
    }
  }
  return out;
}

/** Find all subsets of numbers summing to target by checking all 2^n combinations. */
export function bruteForce(numbers: readonly bigint[], target: bigint): Trace<SubsetSumResult> {
  const n = numbers.length;
  if (n > LIMITS.MAX_BRUTE_FORCE_N) {
    throw new KnapsackError(
      "INPUT_TOO_LARGE",
      `Length ${n} exceeds brute-force limit ${LIMITS.MAX_BRUTE_FORCE_N}.`,
    );
  }

  const choiceBits: string[] = [];
  const total = 1 << n;
  let ops = 0n;

  for (let mask = 0; mask < total; mask++) {
    ops += 1n;
    let sum = 0n;
    let bits = "";
    for (let i = 0; i < n; i++) {
      const bit = (mask >> (n - 1 - i)) & 1;
      bits += bit === 1 ? "1" : "0";
      if (bit === 1) {
        sum += numbers[i]!;
      }
    }
    if (sum === target) {
      choiceBits.push(bits);
    }
  }

  choiceBits.sort();
  return {
    steps: [
      {
        id: "subset_sum.bf.done",
        phase: "solve",
        state: { target, matchCount: choiceBits.length },
      },
    ],
    result: {
      choiceBits,
      solutions: choiceBits.map((b) => bitsToNumbers(numbers, b)),
    },
    stats: { operations: ops },
  };
}

/** Solve Subset Sum for non-negative integers using dynamic programming. */
export function dp(numbers: readonly bigint[], target: bigint): Trace<SubsetSumResult> {
  if (target < 0n || numbers.some((x) => x < 0n)) {
    throw new KnapsackError(
      "INPUT_TOO_LARGE",
      "DP Subset Sum requires non-negative numbers and target.",
    );
  }
  const n = numbers.length;
  if (n > LIMITS.MAX_DP_N || target > BigInt(LIMITS.MAX_DP_CAPACITY)) {
    throw new KnapsackError("INPUT_TOO_LARGE", "DP Subset Sum input exceeds size limits.");
  }
  const targetNum = Number(target);
  if (n * (targetNum + 1) > LIMITS.MAX_DP_CELLS) {
    throw new KnapsackError("INPUT_TOO_LARGE", "DP table exceeds cell limit.");
  }

  const reachable: boolean[][] = Array.from({ length: n + 1 }, () =>
    new Array<boolean>(targetNum + 1).fill(false),
  );
  reachable[0]![0] = true;
  let ops = 0n;

  for (let i = 1; i <= n; i++) {
    const val = numbers[i - 1]!;
    const valNum = Number(val);
    for (let s = 0; s <= targetNum; s++) {
      ops += 1n;
      let can = reachable[i - 1]![s]!;
      if (!can && val <= BigInt(s)) {
        can = reachable[i - 1]![s - valNum]!;
      }
      reachable[i]![s] = can;
    }
  }

  if (!reachable[n]![targetNum]) {
    return {
      steps: [{ id: "subset_sum.dp.none", phase: "solve", state: { target, matchCount: 0 } }],
      result: { choiceBits: [], solutions: [] },
      stats: { operations: ops },
    };
  }

  const choiceBits: string[] = [];
  function backtrack(idx: number, rem: number, acc: string[]): void {
    if (idx === 0) {
      choiceBits.push([...acc].reverse().join(""));
      return;
    }
    const val = numbers[idx - 1]!;
    const valNum = Number(val);
    if (reachable[idx - 1]![rem]) {
      acc.push("0");
      backtrack(idx - 1, rem, acc);
      acc.pop();
    }
    if (val <= BigInt(rem) && reachable[idx - 1]![rem - valNum]) {
      acc.push("1");
      backtrack(idx - 1, rem - valNum, acc);
      acc.pop();
    }
  }

  backtrack(n, targetNum, []);
  choiceBits.sort();

  return {
    steps: [
      {
        id: "subset_sum.dp.done",
        phase: "solve",
        state: { target, matchCount: choiceBits.length },
      },
    ],
    result: {
      choiceBits,
      solutions: choiceBits.map((b) => bitsToNumbers(numbers, b)),
    },
    stats: { operations: ops },
  };
}

/** Find all subsets summing to target using Meet-in-the-Middle in O(2^(n/2)). */
export function meetInTheMiddle(
  numbers: readonly bigint[],
  target: bigint,
): Trace<SubsetSumResult> {
  const n = numbers.length;
  if (n > LIMITS.MAX_MITM_N) {
    throw new KnapsackError(
      "INPUT_TOO_LARGE",
      `Length ${n} exceeds MITM limit ${LIMITS.MAX_MITM_N}.`,
    );
  }

  const mid = Math.floor(n / 2);
  const left = numbers.slice(0, mid);
  const right = numbers.slice(mid);
  if (1 << right.length > LIMITS.MAX_MITM_ENTRIES_PER_SIDE) {
    throw new KnapsackError("INPUT_TOO_LARGE", "MITM side table exceeds entry limit.");
  }

  const leftMap = new Map<bigint, string[]>();
  const leftTotal = 1 << left.length;
  let ops = 0n;

  for (let mask = 0; mask < leftTotal; mask++) {
    ops += 1n;
    let sum = 0n;
    let bits = "";
    for (let i = 0; i < left.length; i++) {
      const bit = (mask >> (left.length - 1 - i)) & 1;
      bits += bit === 1 ? "1" : "0";
      if (bit === 1) sum += left[i]!;
    }
    const existing = leftMap.get(sum);
    if (existing) existing.push(bits);
    else leftMap.set(sum, [bits]);
  }

  const choiceBits: string[] = [];
  const rightTotal = 1 << right.length;
  for (let mask = 0; mask < rightTotal; mask++) {
    ops += 1n;
    let sum = 0n;
    let rBits = "";
    for (let i = 0; i < right.length; i++) {
      const bit = (mask >> (right.length - 1 - i)) & 1;
      rBits += bit === 1 ? "1" : "0";
      if (bit === 1) sum += right[i]!;
    }
    const matches = leftMap.get(target - sum);
    if (matches) {
      for (const lBits of matches) {
        choiceBits.push(lBits + rBits);
      }
    }
  }

  choiceBits.sort();
  return {
    steps: [
      {
        id: "subset_sum.mitm.done",
        phase: "solve",
        state: { target, matchCount: choiceBits.length },
      },
    ],
    result: {
      choiceBits,
      solutions: choiceBits.map((b) => bitsToNumbers(numbers, b)),
    },
    stats: { operations: ops },
  };
}
