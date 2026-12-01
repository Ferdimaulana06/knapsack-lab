import { useState, type JSX } from "react";

export interface PredictPromptProps {
  question: string;
  options?: readonly string[];
  answer: string;
  explanation: string;
}

export function PredictPrompt({
  question,
  options,
  answer,
  explanation,
}: PredictPromptProps): JSX.Element {
  const [selected, setSelected] = useState<number | null>(null);
  const [revealed, setRevealed] = useState(false);

  return (
    <section className="kl-card" aria-label="Tebak dulu">
      <p>
        <strong>Tebak dulu:</strong> {question}
      </p>

      {options && options.length > 0 && (
        <div className="kl-options">
          {options.map((opt, idx) => (
            <button
              key={idx}
              type="button"
              className={`kl-btn kl-option-btn ${selected === idx ? "kl-option-selected" : ""}`}
              aria-pressed={selected === idx}
              onClick={() => setSelected(idx)}
            >
              {opt}
            </button>
          ))}
        </div>
      )}

      {!revealed ? (
        <button type="button" className="kl-btn kl-btn-primary" onClick={() => setRevealed(true)}>
          Ungkap jawaban
        </button>
      ) : (
        <div className="kl-player-narration" aria-live="polite">
          <p>
            <strong>Jawaban:</strong> {answer}
          </p>
          <p>{explanation}</p>
        </div>
      )}
    </section>
  );
}
