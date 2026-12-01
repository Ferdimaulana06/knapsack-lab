import { afterEach, describe, expect, it } from "vitest";
import { loadProgress, saveChapterProgress } from "./progress";

describe("progress localStorage helper", () => {
  const originalWindow = globalThis.window;

  afterEach(() => {
    Object.defineProperty(globalThis, "window", {
      value: originalWindow,
      configurable: true,
    });
  });

  it("saves and loads valid chapter progress and ignores corrupted entries", () => {
    const store = new Map<string, string>();
    Object.defineProperty(globalThis, "window", {
      value: {
        localStorage: {
          getItem: (k: string) => store.get(k) ?? null,
          setItem: (k: string, v: string) => store.set(k, v),
        },
      },
      configurable: true,
    });

    expect(
      saveChapterProgress("04-superincreasing", {
        completed: true,
        quizScore: 3,
        quizTotal: 3,
        updatedAt: "2026-12-01T00:00:00.000Z",
      }),
    ).toBe(true);

    const loaded = loadProgress();
    expect(loaded["04-superincreasing"]?.quizScore).toBe(3);

    store.set("kcl:v1:progress", "{not-json");
    expect(loadProgress()).toEqual({});
  });

  it("survives gracefully when localStorage throws", () => {
    Object.defineProperty(globalThis, "window", {
      value: {
        get localStorage(): Storage {
          throw new Error("SecurityError: denied");
        },
      },
      configurable: true,
    });

    expect(loadProgress()).toEqual({});
    expect(
      saveChapterProgress("04-superincreasing", {
        completed: true,
        updatedAt: "2026-12-01T00:00:00.000Z",
      }),
    ).toBe(false);
  });
});
