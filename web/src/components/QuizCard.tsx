import { useState, type JSX } from "react";

export interface QuizCardProps {
  question: string;
  options: readonly string[];
  correctIndex: number;
  explanation: string;
}

export function QuizCard({
  question,
  options,
  correctIndex,
  explanation,
}: QuizCardProps): JSX.Element {
  const [selected, setSelected] = useState<number | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const isCorrect = submitted && selected === correctIndex;

  return (
    <section className="kl-card" aria-label="Cek pemahaman">
      <p>
        <strong>Cek pemahaman:</strong> {question}
      </p>
      <div className="kl-options">
        {options.map((opt, idx) => (
          <button
            key={idx}
            type="button"
            className={`kl-btn kl-option-btn ${selected === idx ? "kl-option-selected" : ""}`}
            aria-pressed={selected === idx}
            onClick={() => {
              setSelected(idx);
              setSubmitted(false);
            }}
          >
            {opt}
          </button>
        ))}
      </div>

      <button
        type="button"
        className="kl-btn kl-btn-primary"
        disabled={selected === null}
        onClick={() => setSubmitted(true)}
      >
        Periksa jawaban
      </button>

      {submitted && (
        <div className="kl-player-narration" aria-live="polite">
          <p className={isCorrect ? "kl-feedback-ok" : "kl-feedback-bad"}>
            {isCorrect ? "Benar!" : "Kurang tepat."}
          </p>
          <p>{explanation}</p>
        </div>
      )}
    </section>
  );
}
