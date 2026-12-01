import { useMemo, useState, type JSX } from "react";
import { BlockRuler } from "../components/BlockRuler";
import { CostMeter } from "../components/CostMeter";
import { ParamPanel } from "../components/ParamPanel";
import { formatKnapsackError } from "../content/strings";
import { KnapsackError } from "../core/errors";
import { bruteForce, dp, meetInTheMiddle } from "../core/subset-sum";
import { computeSubsetSumScaling } from "./subset-sum-model";
import { parseSequenceInput, parseTargetInput } from "./superincreasing-model";

export function SubsetSumLab(): JSX.Element {
  const [seqText, setSeqText] = useState("2, 3, 5, 7");
  const [targetText, setTargetText] = useState("10");
  const [scaleN, setScaleN] = useState(14);
  const [revealed, setRevealed] = useState(false);

  const solved = useMemo(() => {
    try {
      const nums = parseSequenceInput(seqText);
      const target = parseTargetInput(targetText);
      const bf = bruteForce(nums, target);
      const dpRes = dp(nums, target);
      const mitm = meetInTheMiddle(nums, target);
      return { ok: true as const, nums, target, bf, dpRes, mitm };
    } catch (err) {
      const msg =
        err instanceof KnapsackError
          ? formatKnapsackError(err.code, err.message)
          : "Masukan tidak valid.";
      return { ok: false as const, error: msg };
    }
  }, [seqText, targetText]);

  const scaling = useMemo(() => computeSubsetSumScaling(scaleN), [scaleN]);

  return (
    <section className="kl-card" aria-label="Simulator Subset Sum">
      <h3>Simulator: Subset Sum (Brute Force vs DP vs MITM)</h3>

      <ParamPanel title="Parameter Himpunan & Target" defaultOpen>
        <div className="kl-field">
          <label htmlFor="ss-nums">Daftar bilangan (pisahkan dengan koma)</label>
          <input
            id="ss-nums"
            className="kl-input"
            type="text"
            value={seqText}
            onChange={(e) => {
              setSeqText(e.target.value);
              setRevealed(false);
            }}
          />
        </div>

        <div className="kl-field">
          <label htmlFor="ss-target">Target S</label>
          <input
            id="ss-target"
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
      </ParamPanel>

      {!solved.ok && (
        <div className="kl-player-narration" role="alert">
          <p className="kl-feedback-bad">{solved.error}</p>
        </div>
      )}

      {solved.ok && (
        <>
          <BlockRuler
            values={solved.nums}
            tone="public"
            target={solved.target}
            labels={solved.nums.map((_, i) => `a${i + 1}`)}
            caption="Deret bilangan umum terhadap target S"
          />

          <button type="button" className="kl-btn kl-btn-primary" onClick={() => setRevealed(true)}>
            Cari Semua Subset
          </button>

          {revealed && (
            <>
              <div className="kl-player-narration" role="status">
                {solved.bf.result.solutions.length === 0 ? (
                  <p>Tidak ditemukan subset yang jumlahnya {solved.target.toString()}.</p>
                ) : (
                  <>
                    <p className="kl-feedback-ok">
                      Ditemukan {solved.bf.result.solutions.length} solusi:
                    </p>
                    <ul>
                      {solved.bf.result.solutions.map((sol, idx) => (
                        <li key={idx} className="mono">
                          {`{${sol.map((x) => x.toString()).join(", ")}} (bit: ${solved.bf.result.choiceBits[idx]})`}
                        </li>
                      ))}
                    </ul>
                  </>
                )}
              </div>

              <CostMeter
                title={`Operasi Nyata pada Masukan Ini (n = ${solved.nums.length})`}
                entries={[
                  {
                    label: "MITM (2^(n/2))",
                    operations: solved.mitm.stats.operations,
                    tone: "private",
                  },
                  { label: "DP (n·S)", operations: solved.dpRes.stats.operations, tone: "neutral" },
                  {
                    label: "Brute Force (2ⁿ)",
                    operations: solved.bf.stats.operations,
                    tone: "public",
                  },
                ]}
              />
            </>
          )}

          <div className="kl-card">
            <div className="kl-field">
              <label htmlFor="ss-slider">
                Simulasi pertumbuhan biaya untuk <strong>n = {scaleN}</strong> (geser 4–22)
              </label>
              <input
                id="ss-slider"
                type="range"
                min={4}
                max={22}
                value={scaleN}
                onChange={(e) => setScaleN(Number(e.target.value))}
              />
            </div>
            <CostMeter
              title={`Skala Teoritis pada n = ${scaleN}`}
              entries={[
                { label: "MITM", operations: scaling.mitmOps, tone: "private" },
                { label: "Brute Force (2ⁿ)", operations: scaling.bruteForceOps, tone: "public" },
              ]}
            />
          </div>
        </>
      )}
    </section>
  );
}
