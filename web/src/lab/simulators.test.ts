import { describe, expect, it } from "vitest";
import { KnapsackError } from "../core/errors";
import { bruteForce, dp, greedyByRatio } from "../core/knapsack01";
import { listAllCombinations, parseBoundedItems, parseKnapsack01Items } from "./knapsack01-model";
import { checkKeyConditions, runExploreBrokenQDemo } from "./merkle-hellman-model";
import { computeSubsetSumScaling } from "./subset-sum-model";

describe("Phase 6 simulator models", () => {
  it("parses knapsack01 and bounded items and proves greedy-ratio counterexample", () => {
    const items = parseKnapsack01Items("6, 60\n5, 45\n5, 45");
    const bf = bruteForce(items, 10n).result;
    const dpRes = dp(items, 10n).result;
    const greedy = greedyByRatio(items, 10n).result;
    expect(bf.bestValue).toBe(90n);
    expect(dpRes.bestValue).toBe(90n);
    expect(greedy.bestValue).toBe(60n);
    expect(greedy.heuristic).toBe(true);

    const combos = listAllCombinations(items, 10n);
    expect(combos.length).toBe(8);
    expect(combos.filter((c) => c.feasible).length).toBe(5);

    const bounded = parseBoundedItems("3, 5, 2\n4, 6, 2");
    expect(bounded.length).toBe(2);
    expect(() => parseKnapsack01Items("bad")).toThrow(KnapsackError);
  });

  it("computes subset-sum scaling and enforces limits", () => {
    const p = computeSubsetSumScaling(10);
    expect(p.bruteForceOps).toBe(1024n);
    expect(p.mitmOps).toBe(64n);
    expect(() => computeSubsetSumScaling(30)).toThrow(KnapsackError);
  });

  it("validates all 4 Merkle-Hellman key conditions and demonstrates q <= sum(W) failure", () => {
    const w = [2n, 3n, 7n, 14n, 30n];
    const okConds = checkKeyConditions(w, 61n, 17n);
    expect(okConds.every((c) => c.ok)).toBe(true);

    const badConds = checkKeyConditions(w, 50n, 17n);
    expect(badConds.find((c) => c.id === "q_gt_sum")?.ok).toBe(false);

    const broken = runExploreBrokenQDemo(w, 50n, 17n, "11111");
    expect(broken.exactMatch).toBe(false);
  });
});
