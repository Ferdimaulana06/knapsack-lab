import { useState, type JSX } from "react";

export interface NumberViewProps {
  value: bigint | string;
  label?: string;
}

export function NumberView({ value, label }: NumberViewProps): JSX.Element {
  const [status, setStatus] = useState<"idle" | "copied" | "fallback">("idle");
  const text = typeof value === "bigint" ? value.toString() : value;

  const handleCopy = async () => {
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
        await navigator.clipboard.writeText(text);
        setStatus("copied");
        return;
      }
    } catch {
      // Fall through to manual fallback
    }
    setStatus("fallback");
  };

  return (
    <div className="kl-numview">
      <div className="kl-numview-body">
        {label && <span className="kl-numview-label">{label}</span>}
        <code className="kl-numview-val">{text}</code>
        {status === "fallback" && (
          <p className="kl-numview-label" role="status">
            Clipboard tidak tersedia — blok angka di atas lalu tekan Ctrl+C.
          </p>
        )}
      </div>
      <button
        type="button"
        className="kl-btn"
        onClick={handleCopy}
        aria-label={
          status === "copied" ? `Tersalin ${label ?? "angka"}` : `Salin ${label ?? "angka"}`
        }
      >
        {status === "copied" ? "Tersalin" : "Salin"}
      </button>
    </div>
  );
}
