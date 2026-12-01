import { KnapsackError } from "./errors";
import { LIMITS } from "./limits";
import type { Step, Trace } from "./trace";

export type Knapsack01Item = readonly [weight: bigint, value: bigint];

export interface Knapsack01Result {
  bestValue: bigint;
  solutions: number[][];
  heuristic?: boolean;
}

function validateItems(items: readonly Knapsack01Item[], capacity: bigint): void {
  if (capacity < 0n) {
    throw new KnapsackError("INPUT_TOO_LARGE", "Capacity cannot be negative.");
  }
  for (const [w, v] of items) {
    if (w < 0n || v < 0n) {
      throw new KnapsackError("INPUT_TOO_LARGE", "Weights and values must be non-negative.");
    }
  }
}

function sortSolutions(solutions: number[][]): number[][] {
  return solutions.sort((a, b) => {
    for (let i = 0; i < a.length; i++) {
      if (a[i] !== b[i]) {
        return (a[i] ?? 0) - (b[i] ?? 0);
      }
    }
    return 0;
  });
}

/** Solve 0/1 Knapsack by checking all 2^n subsets; returns all optimal solutions. */
export function bruteForce(
  items: readonly Knapsack01Item[],
  capacity: bigint,
): Trace<Knapsack01Result> {
  validateItems(items, capacity);
  const n = items.length;
  if (n > LIMITS.MAX_BRUTE_FORCE_N) {
    throw new KnapsackError(
      "INPUT_TOO_LARGE",
      `Item count ${n} exceeds brute-force limit ${LIMITS.MAX_BRUTE_FORCE_N}.`,
    );
  }

  let bestValue = 0n;
  let solutions: number[][] = [];
  let ops = 0n;
  const steps: Step[] = [];
  const total = 1 << n;

  for (let mask = 0; mask < total; mask++) {
    ops += 1n;
    const choices = new Array<number>(n);
    let totalW = 0n;
    let totalV = 0n;

    for (let i = 0; i < n; i++) {
      const bit = (mask >> (n - 1 - i)) & 1;
      choices[i] = bit;
      if (bit === 1) {
        totalW += items[i]![0];
        totalV += items[i]![1];
      }
    }

    const feasible = totalW <= capacity;
    if (feasible) {
      if (totalV > bestValue) {
        bestValue = totalV;
        solutions = [choices];
      } else if (totalV === bestValue) {
        solutions.push(choices);
      }
    }

    if (n <= 6) {
      steps.push({
        id: `knapsack01.bf.${mask}`,
        phase: "solve",
        state: { choices, totalW, totalV, feasible },
      });
    }
  }

  return {
    steps,
    result: { bestValue, solutions: sortSolutions(solutions) },
    stats: { operations: ops },
  };
}

/** Solve 0/1 Knapsack via dynamic programming and backtrack all optimal solutions. */
export function dp(items: readonly Knapsack01Item[], capacity: bigint): Trace<Knapsack01Result> {
  validateItems(items, capacity);
  const n = items.length;
  if (n > LIMITS.MAX_DP_N || capacity > BigInt(LIMITS.MAX_DP_CAPACITY)) {
    throw new KnapsackError("INPUT_TOO_LARGE", "DP input exceeds size limits.");
  }
  const capNum = Number(capacity);
  if (n * (capNum + 1) > LIMITS.MAX_DP_CELLS) {
    throw new KnapsackError("INPUT_TOO_LARGE", "DP table exceeds cell limit.");
  }

  const table: bigint[][] = Array.from({ length: n + 1 }, () =>
    new Array<bigint>(capNum + 1).fill(0n),
  );
  let ops = 0n;

  for (let i = 1; i <= n; i++) {
    const [w, v] = items[i - 1]!;
    const wNum = Number(w);
    for (let cap = 0; cap <= capNum; cap++) {
      ops += 1n;
      let best = table[i - 1]![cap]!;
      if (w <= BigInt(cap)) {
        const cand = table[i - 1]![cap - wNum]! + v;
        if (cand > best) {
          best = cand;
        }
      }
      table[i]![cap] = best;
    }
  }

  const bestValue = table[n]![capNum]!;
  const solutions: number[][] = [];

  function backtrack(idx: number, cap: number, current: number[]): void {
    if (idx === 0) {
      solutions.push([...current].reverse());
      return;
    }
    const [w, v] = items[idx - 1]!;
    const wNum = Number(w);
    if (table[idx]![cap] === table[idx - 1]![cap]) {
      current.push(0);
      backtrack(idx - 1, cap, current);
      current.pop();
    }
    if (w <= BigInt(cap) && table[idx]![cap] === table[idx - 1]![cap - wNum]! + v) {
      current.push(1);
      backtrack(idx - 1, cap - wNum, current);
      current.pop();
    }
  }

  backtrack(n, capNum, []);
  return {
    steps: [
      {
        id: "knapsack01.dp.done",
        phase: "solve",
        state: { bestValue, solutionCount: solutions.length },
      },
    ],
    result: { bestValue, solutions: sortSolutions(solutions) },
    stats: { operations: ops },
  };
}

/** Heuristic 0/1 Knapsack greedy by value/weight ratio (not guaranteed optimal). */
export function greedyByRatio(
  items: readonly Knapsack01Item[],
  capacity: bigint,
): Trace<Knapsack01Result> {
  validateItems(items, capacity);
  const n = items.length;
  const order = Array.from({ length: n }, (_, i) => i).sort((a, b) => {
    const [wa, va] = items[a]!;
    const [wb, vb] = items[b]!;
    if (wa === 0n && wb === 0n) return a - b;
    if (wa === 0n) return -1;
    if (wb === 0n) return 1;
    const lhs = va * wb;
    const rhs = vb * wa;
    if (lhs !== rhs) return lhs > rhs ? -1 : 1;
    return a - b;
  });

  const chosen = new Array<number>(n).fill(0);
  let rem = capacity;
  let totalV = 0n;
  let ops = BigInt(n);
  const steps: Step[] = [];

  for (const i of order) {
    ops += 1n;
    const [w, v] = items[i]!;
    const taken = w <= rem;
    if (taken) {
      chosen[i] = 1;
      rem -= w;
      totalV += v;
    }
    steps.push({
      id: `knapsack01.greedy.${i}`,
      phase: "solve",
      state: { index: i, weight: w, value: v, taken, remaining: rem },
      highlight: { indices: [i], label: taken ? "taken" : "skipped" },
    });
  }

  return {
    steps,
    result: { bestValue: totalV, solutions: [chosen], heuristic: true },
    stats: { operations: ops },
  };
}
