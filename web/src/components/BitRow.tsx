import type { JSX } from "react";

export interface BitRowProps {
  bits: string;
  interactive?: boolean;
  onToggle?: (index: number) => void;
  labelPrefix?: string;
}

export function BitRow({
  bits,
  interactive = false,
  onToggle,
  labelPrefix = "bit",
}: BitRowProps): JSX.Element {
  return (
    <div className="kl-bitrow" role="group" aria-label="Deretan bit pesan">
      {Array.from(bits).map((bit, idx) => {
        const isOn = bit === "1";
        const className = `kl-bit ${isOn ? "kl-bit-on" : ""} ${interactive ? "kl-bit-btn" : ""}`;

        if (interactive && onToggle) {
          return (
            <button
              key={idx}
              type="button"
              className={className}
              aria-pressed={isOn}
              onClick={() => onToggle(idx)}
            >
              <span className="sr-only">{`${labelPrefix} ${idx + 1}, nilai `}</span>
              <span>{bit}</span>
              <span className="kl-bit-idx">{`m${idx + 1}`}</span>
            </button>
          );
        }

        return (
          <div key={idx} className={className}>
            <span className="sr-only">{`${labelPrefix} ${idx + 1}, nilai `}</span>
            <span>{bit}</span>
            <span className="kl-bit-idx">{`m${idx + 1}`}</span>
          </div>
        );
      })}
    </div>
  );
}
