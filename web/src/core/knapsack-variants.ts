import { KnapsackError } from "./errors";
import { LIMITS } from "./limits";
import type { Trace } from "./trace";

export type BoundedItem = readonly [weight: bigint, value: bigint, bound: bigint];
export type UnboundedItem = readonly [weight: bigint, value: bigint];

export interface VariantResult {
  bestValue: bigint;
  solution: number[];
}

/** Solve Bounded Knapsack where each item is [weight, value, bound]. */
export function boundedDp(items: readonly BoundedItem[], capacity: bigint): Trace<VariantResult> {
  if (capacity < 0n) {
    throw new KnapsackError("INPUT_TOO_LARGE", "Capacity cannot be negative.");
  }
  for (const [w, v, b] of items) {
    if (w < 0n || v < 0n || b < 0n) {
      throw new KnapsackError("INPUT_TOO_LARGE", "Weights, values, and bounds must be >= 0.");
    }
  }
  const n = items.length;
  if (n > LIMITS.MAX_DP_N || capacity > BigInt(LIMITS.MAX_DP_CAPACITY)) {
    throw new KnapsackError("INPUT_TOO_LARGE", "Bounded DP input exceeds size limits.");
  }
  const capNum = Number(capacity);

  const table: bigint[][] = Array.from({ length: n + 1 }, () =>
    new Array<bigint>(capNum + 1).fill(0n),
  );
  const choice: number[][] = Array.from({ length: n + 1 }, () =>
    new Array<number>(capNum + 1).fill(0),
  );
  let ops = 0n;

  for (let i = 1; i <= n; i++) {
    const [w, v, b] = items[i - 1]!;
    const bNum = Number(b);
    for (let cap = 0; cap <= capNum; cap++) {
      let best = table[i - 1]![cap]!;
      let bestK = 0;
      const maxK = w === 0n ? bNum : Math.min(bNum, Math.floor(cap / Number(w)));
      for (let k = 0; k <= maxK; k++) {
        ops += 1n;
        const cand = table[i - 1]![cap - k * Number(w)]! + BigInt(k) * v;
        if (cand > best) {
          best = cand;
          bestK = k;
        }
      }
      table[i]![cap] = best;
      choice[i]![cap] = bestK;
    }
  }

  const counts = new Array<number>(n).fill(0);
  let rem = capNum;
  for (let i = n; i >= 1; i--) {
    const k = choice[i]![rem]!;
    counts[i - 1] = k;
    rem -= k * Number(items[i - 1]![0]);
  }

  return {
    steps: [
      {
        id: "bounded.dp.done",
        phase: "solve",
        state: { bestValue: table[n]![capNum]!, solution: counts },
      },
    ],
    result: { bestValue: table[n]![capNum]!, solution: counts },
    stats: { operations: ops },
  };
}

/** Solve Unbounded Knapsack where each item [weight, value] can be taken arbitrarily. */
export function unboundedDp(
  items: readonly UnboundedItem[],
  capacity: bigint,
): Trace<VariantResult> {
  if (capacity < 0n) {
    throw new KnapsackError("INPUT_TOO_LARGE", "Capacity cannot be negative.");
  }
  for (const [w, v] of items) {
    if (w <= 0n || v < 0n) {
      throw new KnapsackError("INPUT_TOO_LARGE", "Weights must be > 0 and values >= 0.");
    }
  }
  const n = items.length;
  if (n > LIMITS.MAX_DP_N || capacity > BigInt(LIMITS.MAX_DP_CAPACITY)) {
    throw new KnapsackError("INPUT_TOO_LARGE", "Unbounded DP input exceeds size limits.");
  }
  const capNum = Number(capacity);

  const dpVal = new Array<bigint>(capNum + 1).fill(0n);
  const parent = new Array<number>(capNum + 1).fill(-1);
  let ops = 0n;

  for (let cap = 1; cap <= capNum; cap++) {
    for (let i = 0; i < n; i++) {
      ops += 1n;
      const [w, v] = items[i]!;
      const wNum = Number(w);
      if (wNum <= cap && dpVal[cap - wNum]! + v > dpVal[cap]!) {
        dpVal[cap] = dpVal[cap - wNum]! + v;
        parent[cap] = i;
      }
    }
  }

  const counts = new Array<number>(n).fill(0);
  let rem = capNum;
  while (rem > 0 && parent[rem] !== -1) {
    const idx = parent[rem]!;
    counts[idx] = (counts[idx] ?? 0) + 1;
    rem -= Number(items[idx]![0]);
  }

  return {
    steps: [
      {
        id: "unbounded.dp.done",
        phase: "solve",
        state: { bestValue: dpVal[capNum]!, solution: counts },
      },
    ],
    result: { bestValue: dpVal[capNum]!, solution: counts },
    stats: { operations: ops },
  };
}
