import { useMemo, useState, type JSX } from "react";
import { BitRow } from "../components/BitRow";
import { BlockRuler } from "../components/BlockRuler";
import { Callout } from "../components/Callout";
import { CostMeter } from "../components/CostMeter";
import { ParamPanel } from "../components/ParamPanel";
import { StepPlayer } from "../components/StepPlayer";
import { KnapsackError } from "../core/errors";
import { isSuperincreasing, solve } from "../core/superincreasing";
import type { Trace } from "../core/trace";
import { formatKnapsackError } from "../content/strings";
import { parseSequenceInput, parseTargetInput, runGreedyExplore } from "./superincreasing-model";

export function SuperincreasingSolver(): JSX.Element {
  const [seqText, setSeqText] = useState("2, 3, 7, 14, 30");
  const [targetText, setTargetText] = useState("23");
  const [exploreMode, setExploreMode] = useState(false);
  const [guessBits, setGuessBits] = useState("00000");
  const [revealed, setRevealed] = useState(false);

  const parsed = useMemo(() => {
    try {
      const seq = parseSequenceInput(seqText);
      const target = parseTargetInput(targetText);
      return { ok: true as const, seq, target };
    } catch (err) {
      const msg =
        err instanceof KnapsackError
          ? formatKnapsackError(err.code, err.message)
          : "Masukan tidak valid.";
      return { ok: false as const, error: msg };
    }
  }, [seqText, targetText]);

  const normalizedGuess = useMemo(() => {
    if (!parsed.ok) return "";
    const n = parsed.seq.length;
    if (guessBits.length === n) return guessBits;
    return guessBits.slice(0, n).padEnd(n, "0");
  }, [parsed, guessBits]);

  const execution = useMemo(() => {
    if (!parsed.ok) return null;
    if (exploreMode) {
      return runGreedyExplore(parsed.seq, parsed.target);
    }
    try {
      const tr: Trace<string> = solve(parsed.seq, parsed.target);
      return {
        trace: tr,
        isStrictSuperincreasing: true,
        failed: false,
        remaining: 0n,
      };
    } catch (err) {
      const msg =
        err instanceof KnapsackError
          ? formatKnapsackError(err.code, err.message)
          : "Gagal menjalankan solver.";
      return { error: msg };
    }
  }, [parsed, exploreMode]);

  const toggleGuessBit = (idx: number) => {
    setGuessBits(
      normalizedGuess
        .split("")
        .map((ch, i) => (i === idx ? (ch === "1" ? "0" : "1") : ch))
        .join(""),
    );
  };

  const guessSum = useMemo(() => {
    if (!parsed.ok) return 0n;
    let total = 0n;
    for (let i = 0; i < parsed.seq.length; i++) {
      if (normalizedGuess[i] === "1") total += parsed.seq[i]!;
    }
    return total;
  }, [parsed, normalizedGuess]);

  const applyExplorePreset = () => {
    setExploreMode(true);
    setSeqText("2, 4, 5, 8");
    setTargetText("9");
    setGuessBits("0000");
    setRevealed(true);
  };

  const resetDefault = () => {
    setExploreMode(false);
    setSeqText("2, 3, 7, 14, 30");
    setTargetText("23");
    setGuessBits("00000");
    setRevealed(false);
  };

  return (
    <section className="kl-card" aria-label="Simulator Deret Superincreasing">
      <h3>Simulator: Pencarian Greedy Superincreasing</h3>

      <ParamPanel title="Parameter Deret & Target" defaultOpen>
        <div className="kl-field">
          <label htmlFor="si-seq">Deret W (pisahkan dengan koma)</label>
          <input
            id="si-seq"
            className="kl-input"
            type="text"
            inputMode="text"
            value={seqText}
            onChange={(e) => {
              setSeqText(e.target.value);
              setRevealed(false);
            }}
          />
        </div>

        <div className="kl-field">
          <label htmlFor="si-target">Target S</label>
          <input
            id="si-target"
            className="kl-input"
            type="text"
            inputMode="numeric"
            value={targetText}
            onChange={(e) => {
              setTargetText(e.target.value);
              setRevealed(false);
            }}
          />
        </div>

        <div className="kl-checkbox-row">
          <input
            id="si-explore"
            type="checkbox"
            checked={exploreMode}
            onChange={(e) => setExploreMode(e.target.checked)}
          />
          <label htmlFor="si-explore">
            Mode Eksplor (izinkan deret non-superincreasing untuk melihat greedy gagal)
          </label>
        </div>

        <div className="kl-actions-row">
          <button type="button" className="kl-btn" onClick={applyExplorePreset}>
            Coba Deret Gagal (2,4,5,8 → 9)
          </button>
          <button type="button" className="kl-btn" onClick={resetDefault}>
            Reset Contoh Utama
          </button>
        </div>
      </ParamPanel>

      {!parsed.ok && (
        <div className="kl-player-narration" role="alert">
          <p className="kl-feedback-bad">{parsed.error}</p>
        </div>
      )}

      {parsed.ok && (
        <>
          <BlockRuler
            values={parsed.seq}
            tone={isSuperincreasing(parsed.seq) ? "private" : "public"}
            target={parsed.target}
            labels={parsed.seq.map((_, i) => `w${i + 1}`)}
            caption="Panjang balok elemen deret W terhadap target S"
          />

          <div className="kl-card">
            <p>
              <strong>Langkah 1 — Tebak dulu:</strong> Ketuk bit di bawah untuk menebak elemen mana
              yang dijumlahkan agar mencapai <code>{parsed.target.toString()}</code>.
            </p>
            <BitRow bits={normalizedGuess} interactive onToggle={toggleGuessBit} />
            <p className="mono">
              Jumlah tebakanmu: <strong>{guessSum.toString()}</strong> (target:{" "}
              {parsed.target.toString()})
            </p>
            <button
              type="button"
              className="kl-btn kl-btn-primary"
              onClick={() => setRevealed(true)}
            >
              Ungkap &amp; Jalankan Greedy
            </button>
          </div>

          {revealed && execution && "error" in execution && (
            <div className="kl-player-narration" role="alert">
              <p className="kl-feedback-bad">{execution.error}</p>
              <p>
                Aktifkan <strong>Mode Eksplor</strong> di atas jika ingin melihat langkah greedy
                tetap berjalan dan berhenti dengan sisa ≠ 0.
              </p>
            </div>
          )}

          {revealed && execution && !("error" in execution) && (
            <>
              {execution.failed ? (
                <Callout variant="kesalahan" title="Greedy Gagal!">
                  <p>
                    {!execution.isStrictSuperincreasing
                      ? "Deret ini bukan superincreasing ketat. "
                      : ""}
                    Greedy berhenti dengan sisa <strong>{execution.remaining.toString()}</strong>{" "}
                    (bukan 0), padahal untuk <code>2, 4, 5, 8</code> target <code>9</code>{" "}
                    sebenarnya bisa dibentuk dari <code>4 + 5 = 9</code>!
                  </p>
                </Callout>
              ) : (
                <div className="kl-player-narration" role="status">
                  <p className="kl-feedback-ok">
                    Hasil Greedy: <code>{execution.trace.result}</code>{" "}
                    {normalizedGuess === execution.trace.result
                      ? "— Tebakanmu tepat!"
                      : "(berbeda dengan tebakanmu)"}
                  </p>
                </div>
              )}

              <StepPlayer
                trace={execution.trace}
                title="Langkah Demi Langkah Greedy"
                renderStepVisual={(step) => {
                  const idx = typeof step.state.index === "number" ? step.state.index : undefined;
                  const rem =
                    typeof step.state.remainingAfter === "bigint" ? step.state.remainingAfter : 0n;
                  return (
                    <BlockRuler
                      values={parsed.seq}
                      tone={execution.isStrictSuperincreasing ? "private" : "public"}
                      target={rem}
                      activeIndices={idx !== undefined ? [idx] : []}
                      labels={parsed.seq.map((_, i) => `w${i + 1}`)}
                    />
                  );
                }}
              />

              <CostMeter
                title={`Biaya Komputasi untuk n = ${parsed.seq.length}`}
                entries={[
                  {
                    label: `Greedy (O(n))`,
                    operations: execution.trace.stats.operations,
                    tone: "private",
                  },
                  {
                    label: `Brute Force (2^${parsed.seq.length})`,
                    operations: 1n << BigInt(Math.min(parsed.seq.length, 60)),
                    tone: "public",
                  },
                ]}
              />
            </>
          )}
        </>
      )}
    </section>
  );
}
