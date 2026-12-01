export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface QuizFile {
  chapter: string;
  title: string;
  questions: QuizQuestion[];
}

export function validateQuizFile(data: unknown): QuizFile {
  if (!data || typeof data !== "object") {
    throw new Error("Quiz data must be an object.");
  }
  const obj = data as Record<string, unknown>;
  if (typeof obj.chapter !== "string" || typeof obj.title !== "string") {
    throw new Error("Quiz must have string chapter and title.");
  }
  if (!Array.isArray(obj.questions) || obj.questions.length === 0) {
    throw new Error("Quiz must contain at least one question.");
  }
  const questions: QuizQuestion[] = obj.questions.map((q, idx) => {
    if (!q || typeof q !== "object") {
      throw new Error(`Question ${idx} must be an object.`);
    }
    const item = q as Record<string, unknown>;
    if (
      typeof item.id !== "string" ||
      typeof item.question !== "string" ||
      !Array.isArray(item.options) ||
      item.options.length < 2 ||
      !item.options.every((o) => typeof o === "string") ||
      typeof item.correctIndex !== "number" ||
      !Number.isInteger(item.correctIndex) ||
      item.correctIndex < 0 ||
      item.correctIndex >= item.options.length ||
      typeof item.explanation !== "string"
    ) {
      throw new Error(`Invalid question schema at index ${idx}.`);
    }
    return {
      id: item.id,
      question: item.question,
      options: item.options,
      correctIndex: item.correctIndex,
      explanation: item.explanation,
    };
  });

  return {
    chapter: obj.chapter,
    title: obj.title,
    questions,
  };
}
