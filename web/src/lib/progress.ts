const STORAGE_KEY = "kcl:v1:progress";

export interface ChapterProgress {
  completed: boolean;
  quizScore?: number;
  quizTotal?: number;
  updatedAt: string;
}

export type ProgressMap = Record<string, ChapterProgress>;

function isValidChapterProgress(val: unknown): val is ChapterProgress {
  if (!val || typeof val !== "object") return false;
  const obj = val as Record<string, unknown>;
  if (typeof obj.completed !== "boolean" || typeof obj.updatedAt !== "string") {
    return false;
  }
  if (obj.quizScore !== undefined && typeof obj.quizScore !== "number") return false;
  if (obj.quizTotal !== undefined && typeof obj.quizTotal !== "number") return false;
  return true;
}

export function loadProgress(): ProgressMap {
  try {
    if (typeof window === "undefined" || !window.localStorage) {
      return {};
    }
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return {};
    }
    const clean: ProgressMap = {};
    for (const [k, v] of Object.entries(parsed as Record<string, unknown>)) {
      if (isValidChapterProgress(v)) {
        clean[k] = v;
      }
    }
    return clean;
  } catch {
    return {};
  }
}

export function saveChapterProgress(chapter: string, progress: ChapterProgress): boolean {
  try {
    if (typeof window === "undefined" || !window.localStorage) {
      return false;
    }
    const current = loadProgress();
    current[chapter] = progress;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(current));
    return true;
  } catch {
    return false;
  }
}
