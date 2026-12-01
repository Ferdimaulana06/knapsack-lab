import { useState, type JSX } from "react";
import type { BlockTone } from "./BlockRuler";

export interface CostEntry {
  label: string;
  operations: bigint;
  tone?: BlockTone;
}

export interface CostMeterProps {
  title?: string;
  entries: readonly CostEntry[];
  allowLogToggle?: boolean;
}

const SVG_W = 640;
const LABEL_W = 140;
const RIGHT_PAD = 96;
const PLOT_W = SVG_W - LABEL_W - RIGHT_PAD;
const ROW_H = 34;
const BAR_H = 22;

function log2BigInt(val: bigint): number {
  if (val <= 1n) return 0;
  const bitLen = val.toString(2).length;
  const shift = Math.max(0, bitLen - 53);
  return Math.log2(Number(val >> BigInt(shift))) + shift;
}

export function CostMeter({
  title = "Perbandingan Jumlah Operasi",
  entries,
  allowLogToggle = true,
}: CostMeterProps): JSX.Element {
  const [logScale, setLogScale] = useState(true);

  const metric = (ops: bigint): number => {
    if (ops <= 0n) return 0;
    if (logScale) return Math.max(log2BigInt(ops), 0.5);
    return Number(ops > 1_000_000_000n ? 1_000_000_000n : ops);
  };

  let maxMetric = 1;
  for (const e of entries) {
    const m = metric(e.operations);
    if (m > maxMetric) maxMetric = m;
  }

  const height = 20 + Math.max(entries.length, 1) * ROW_H;

  return (
    <section className="kl-card" aria-label={title}>
      <div className="kl-player-head">
        <strong>{title}</strong>
        {allowLogToggle && (
          <button
            type="button"
            className="kl-btn"
            aria-pressed={logScale}
            onClick={() => setLogScale((s) => !s)}
          >
            {logScale ? "Skala: Log₂" : "Skala: Linear"}
          </button>
        )}
      </div>

      <div className="kl-ruler-wrap">
        <svg
          className="kl-ruler-svg"
          viewBox={`0 0 ${SVG_W} ${height}`}
          role="img"
          aria-label={title}
        >
          <title>{title}</title>
          {entries.map((entry, idx) => {
            const y = 12 + idx * ROW_H;
            const m = metric(entry.operations);
            const barW = Math.max((m / maxMetric) * PLOT_W, 8);
            const roleClass = `kl-bar-${entry.tone ?? "neutral"}`;
            return (
              <g key={entry.label}>
                <text className="kl-ruler-label" x={LABEL_W - 8} y={y + 15} textAnchor="end">
                  {entry.label}
                </text>
                <rect className={roleClass} x={LABEL_W} y={y} width={barW} height={BAR_H} rx={3} />
                <text className="kl-ruler-label" x={LABEL_W + barW + 8} y={y + 15}>
                  {entry.operations.toLocaleString("id-ID")}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </section>
  );
}
