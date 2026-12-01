import { useEffect, useState, type JSX } from "react";
import { validateQuizFile, type QuizFile } from "../content/quiz-schema";
import { loadProgress, saveChapterProgress } from "../lib/progress";

export interface QuizSectionProps {
  quizData: unknown;
}

export function QuizSection({ quizData }: QuizSectionProps): JSX.Element {
  const quiz: QuizFile = validateQuizFile(quizData);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [savedBanner, setSavedBanner] = useState<string | null>(null);

  useEffect(() => {
    const prog = loadProgress()[quiz.chapter];
    if (prog?.completed) {
      setSavedBanner(
        `Progres tersimpan: skor terakhir ${prog.quizScore ?? 0}/${prog.quizTotal ?? quiz.questions.length}.`,
      );
    }
  }, [quiz.chapter, quiz.questions.length]);

  const allAnswered = quiz.questions.every((q) => answers[q.id] !== undefined);
  const score = quiz.questions.filter((q) => answers[q.id] === q.correctIndex).length;

  const handleSubmit = () => {
    setSubmitted(true);
    const ok = saveChapterProgress(quiz.chapter, {
      completed: true,
      quizScore: score,
      quizTotal: quiz.questions.length,
      updatedAt: new Date().toISOString(),
    });
    setSavedBanner(
      ok
        ? `Progres tersimpan: skor ${score}/${quiz.questions.length}.`
        : `Skor ${score}/${quiz.questions.length} (penyimpanan lokal tidak tersedia di browser ini).`,
    );
  };

  return (
    <section className="kl-card" aria-label={quiz.title}>
      <h3>{quiz.title}</h3>
      {savedBanner && (
        <p className="kl-numview-label" role="status">
          {savedBanner}
        </p>
      )}

      {quiz.questions.map((q, qIdx) => {
        const chosen = answers[q.id];
        const isCorrect = chosen === q.correctIndex;
        return (
          <div key={q.id} className="kl-card">
            <p>
              <strong>Soal {qIdx + 1}:</strong> {q.question}
            </p>
            <div className="kl-options">
              {q.options.map((opt, oIdx) => (
                <button
                  key={oIdx}
                  type="button"
                  className={`kl-btn kl-option-btn ${chosen === oIdx ? "kl-option-selected" : ""}`}
                  aria-pressed={chosen === oIdx}
                  onClick={() => {
                    setAnswers((prev) => ({ ...prev, [q.id]: oIdx }));
                    setSubmitted(false);
                  }}
                >
                  {opt}
                </button>
              ))}
            </div>
            {submitted && (
              <div className="kl-player-narration" aria-live="polite">
                <p className={isCorrect ? "kl-feedback-ok" : "kl-feedback-bad"}>
                  {isCorrect ? "Benar!" : "Kurang tepat."}
                </p>
                <p>{q.explanation}</p>
              </div>
            )}
          </div>
        );
      })}

      <button
        type="button"
        className="kl-btn kl-btn-primary"
        disabled={!allAnswered}
        onClick={handleSubmit}
      >
        Simpan &amp; Periksa Semua Jawaban
      </button>
    </section>
  );
}
