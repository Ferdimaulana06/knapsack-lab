import { describe, expect, it } from "vitest";
import { KnapsackError } from "../core/errors";
import { validateQuizFile } from "../content/quiz-schema";
import quiz04 from "../content/quiz/04.json";
import { parseSequenceInput, parseTargetInput, runGreedyExplore } from "./superincreasing-model";

describe("superincreasing-model and quiz schema", () => {
  it("parses valid sequence and target strictly", () => {
    expect(parseSequenceInput("2, 3, 7, 14, 30")).toEqual([2n, 3n, 7n, 14n, 30n]);
    expect(parseTargetInput("23")).toBe(23n);
    expect(() => parseSequenceInput("2, -3, 7")).toThrow(KnapsackError);
    expect(() => parseSequenceInput("")).toThrow(KnapsackError);
    expect(() => parseTargetInput("abc")).toThrow(KnapsackError);
  });

  it("demonstrates greedy failure in Mode Eksplor on non-superincreasing sequence", () => {
    const res = runGreedyExplore([2n, 4n, 5n, 8n], 9n);
    expect(res.isStrictSuperincreasing).toBe(false);
    expect(res.failed).toBe(true);
    expect(res.remaining).toBe(1n);
    expect(res.trace.result).toBe("0001");
  });

  it("validates quiz 04.json schema", () => {
    const q = validateQuizFile(quiz04);
    expect(q.chapter).toBe("04-superincreasing");
    expect(q.questions.length).toBeGreaterThanOrEqual(3);
  });
});
