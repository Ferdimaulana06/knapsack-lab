import type { JSX } from "react";

export type BlockTone = "private" | "public" | "neutral";

export interface BlockRulerProps {
  values: readonly bigint[];
  tone?: BlockTone;
  target?: bigint;
  modulo?: bigint;
  activeIndices?: readonly number[];
  skippedIndices?: readonly number[];
  labels?: readonly string[];
  caption?: string;
}

const SVG_WIDTH = 640;
const LABEL_COL_W = 56;
const RIGHT_PAD = 48;
const PLOT_W = SVG_WIDTH - LABEL_COL_W - RIGHT_PAD;
const ROW_H = 34;
const BAR_H = 22;
const TOP_PAD = 24;
const MIN_BAR_W = 14;

export function BlockRuler({
  values,
  tone = "neutral",
  target,
  modulo,
  activeIndices = [],
  skippedIndices = [],
  labels,
  caption = "Visualisasi panjang balok sebanding dengan nilai bilangan",
}: BlockRulerProps): JSX.Element {
  let maxVal = target && target > 0n ? target : 1n;
  for (const v of values) {
    if (v > maxVal) maxVal = v;
  }
  if (modulo && modulo > maxVal) {
    maxVal = modulo;
  }

  const scaleX = (val: bigint): number => {
    if (maxVal <= 0n || val <= 0n) return 0;
    const scaled = Number((val * 10000n) / maxVal) / 10000;
    return scaled * PLOT_W;
  };

  const height = TOP_PAD + Math.max(values.length, 1) * ROW_H + 20;
  const activeSet = new Set(activeIndices);
  const skippedSet = new Set(skippedIndices);

  const modMarkers: bigint[] = [];
  if (modulo && modulo > 0n) {
    for (let k = 1n; k * modulo <= maxVal && k <= 10n; k++) {
      modMarkers.push(k * modulo);
    }
  }

  return (
    <div className="kl-ruler-wrap">
      <svg
        className="kl-ruler-svg"
        viewBox={`0 0 ${SVG_WIDTH} ${height}`}
        role="img"
        aria-label={caption}
      >
        <title>{caption}</title>

        {/* Baseline axis */}
        <line
          className="kl-ruler-axis"
          x1={LABEL_COL_W}
          y1={TOP_PAD - 6}
          x2={LABEL_COL_W}
          y2={height - 12}
        />

        {/* Modulo-fold markers */}
        {modMarkers.map((m) => {
          const x = LABEL_COL_W + scaleX(m);
          return (
            <g key={`mod-${m.toString()}`}>
              <line className="kl-ruler-mod" x1={x} y1={TOP_PAD - 6} x2={x} y2={height - 12} />
              <text className="kl-ruler-label" x={x} y={14} textAnchor="middle">
                {`q=${m.toString()}`}
              </text>
            </g>
          );
        })}

        {/* Target marker */}
        {target !== undefined && target >= 0n && (
          <g>
            <line
              className="kl-ruler-target"
              x1={LABEL_COL_W + scaleX(target)}
              y1={TOP_PAD - 6}
              x2={LABEL_COL_W + scaleX(target)}
              y2={height - 12}
            />
            <text
              className="kl-ruler-label"
              x={LABEL_COL_W + scaleX(target)}
              y={14}
              textAnchor="middle"
            >
              {`S=${target.toString()}`}
            </text>
          </g>
        )}

        {/* Bars */}
        {values.map((val, idx) => {
          const y = TOP_PAD + idx * ROW_H;
          const rawW = scaleX(val);
          const barW = Math.max(rawW, MIN_BAR_W);
          const isSmall = barW < 42;
          const isActive = activeSet.has(idx);
          const isSkipped = skippedSet.has(idx);

          const classes = [
            `kl-bar-${tone}`,
            isActive ? "kl-bar-active" : "",
            isSkipped ? "kl-bar-skipped" : "",
          ]
            .filter(Boolean)
            .join(" ");

          const rowLabel = labels?.[idx] ?? `#${idx + 1}`;
          const valText = val.toString();

          return (
            <g key={`${idx}-${valText}`}>
              <text className="kl-ruler-label" x={LABEL_COL_W - 8} y={y + 15} textAnchor="end">
                {rowLabel}
              </text>
              <rect className={classes} x={LABEL_COL_W} y={y} width={barW} height={BAR_H} rx={3} />
              {isSmall ? (
                <text className="kl-ruler-label" x={LABEL_COL_W + barW + 6} y={y + 15}>
                  {valText}
                </text>
              ) : (
                <text className="kl-ruler-label-on-bar" x={LABEL_COL_W + 8} y={y + 15}>
                  {valText}
                </text>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
}
