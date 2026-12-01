import { useEffect, useState, type JSX, type KeyboardEvent, type ReactNode } from "react";
import type { Step, Trace } from "../core/trace";

export interface StepPlayerProps<R> {
  trace: Trace<R>;
  title?: string;
  renderStepVisual?: (step: Step, index: number) => ReactNode;
  formatNarrative?: (step: Step, index: number) => string;
}

function defaultNarrative(step: Step, index: number): string {
  const s = step.state;
  if (typeof s.element === "bigint" && typeof s.taken === "boolean") {
    return `Langkah ${index + 1}: cek elemen ${s.element.toString()} terhadap sisa ${String(s.remainingBefore)} → ${s.taken ? "ambil (bit 1)" : "lewati (bit 0)"}, sisa ${String(s.remainingAfter)}.`;
  }
  return `Langkah ${index + 1}: ${step.id}`;
}

export function StepPlayer<R>({
  trace,
  title = "Pemutar Langkah",
  renderStepVisual,
  formatNarrative = defaultNarrative,
}: StepPlayerProps<R>): JSX.Element {
  const total = trace.steps.length;
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speedMs, setSpeedMs] = useState(900);

  const safeIndex = Math.min(index, Math.max(total - 1, 0));
  const currentStep = trace.steps[safeIndex];

  useEffect(() => {
    if (!playing || total === 0) return;
    if (safeIndex >= total - 1) {
      setPlaying(false);
      return;
    }
    const reducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const delay = reducedMotion ? Math.max(speedMs, 1200) : speedMs;
    const timer = window.setTimeout(() => {
      setIndex((prev) => Math.min(prev + 1, total - 1));
    }, delay);
    return () => window.clearTimeout(timer);
  }, [playing, safeIndex, total, speedMs]);

  const stepBack = () => {
    setPlaying(false);
    setIndex((prev) => Math.max(prev - 1, 0));
  };

  const stepForward = () => {
    setPlaying(false);
    setIndex((prev) => Math.min(prev + 1, Math.max(total - 1, 0)));
  };

  const togglePlay = () => {
    if (total === 0) return;
    if (safeIndex >= total - 1) {
      setIndex(0);
      setPlaying(true);
    } else {
      setPlaying((p) => !p);
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      stepBack();
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      stepForward();
    } else if (e.key === " " && (e.target as HTMLElement).tagName !== "BUTTON") {
      e.preventDefault();
      togglePlay();
    }
  };

  return (
    <section className="kl-player" aria-label={title}>
      <div className="kl-player-head">
        <strong>{title}</strong>
        <span className="kl-player-counter">
          {total > 0 ? `Langkah ${safeIndex + 1} / ${total}` : "0 langkah"} ·{" "}
          {`Operasi: ${trace.stats.operations.toString()}`}
        </span>
      </div>

      {currentStep && renderStepVisual && renderStepVisual(currentStep, safeIndex)}

      <div className="kl-player-narration" aria-live="polite">
        {currentStep ? formatNarrative(currentStep, safeIndex) : "Belum ada langkah."}
      </div>

      <div className="kl-player-controls" role="group" aria-label="Kontrol pemutar langkah">
        <button
          type="button"
          className="kl-btn"
          onClick={stepBack}
          onKeyDown={handleKeyDown}
          disabled={safeIndex <= 0}
          aria-label="Mundur ke langkah sebelumnya"
        >
          Mundur
        </button>
        <button
          type="button"
          className="kl-btn kl-btn-primary"
          onClick={togglePlay}
          onKeyDown={handleKeyDown}
          disabled={total === 0}
          aria-label={playing ? "Jeda animasi langkah" : "Putar animasi langkah"}
        >
          {playing ? "Jeda" : "Putar"}
        </button>
        <button
          type="button"
          className="kl-btn"
          onClick={stepForward}
          onKeyDown={handleKeyDown}
          disabled={safeIndex >= total - 1}
          aria-label="Maju ke langkah berikutnya"
        >
          Maju
        </button>
        <label>
          <span className="kl-numview-label">Kecepatan</span>
          <select
            className="kl-select"
            aria-label="Kecepatan putar"
            value={speedMs}
            onKeyDown={handleKeyDown}
            onChange={(e) => setSpeedMs(Number(e.target.value))}
          >
            <option value={1500}>0.5x</option>
            <option value={900}>1x</option>
            <option value={450}>2x</option>
          </select>
        </label>
      </div>
    </section>
  );
}
