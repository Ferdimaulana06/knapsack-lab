import { useMemo, useState, type JSX } from "react";
import { Callout } from "../components/Callout";
import { CostMeter } from "../components/CostMeter";
import { ParamPanel } from "../components/ParamPanel";
import { formatKnapsackError } from "../content/strings";
import { KnapsackError } from "../core/errors";
import { boundedDp, unboundedDp } from "../core/knapsack-variants";
import { bruteForce, dp, greedyByRatio } from "../core/knapsack01";
import { listAllCombinations, parseBoundedItems, parseKnapsack01Items } from "./knapsack01-model";
import { parseTargetInput } from "./superincreasing-model";

type VariantMode = "01" | "bounded" | "unbounded";

const PRESET_CARGO = "5, 10\n4, 40\n6, 30\n3, 50";
const PRESET_COUNTER = "6, 60\n5, 45\n5, 45";
const PRESET_BOUNDED = "3, 5, 2\n4, 6, 2";
const PRESET_UNBOUNDED = "3, 5\n5, 7";

export function Knapsack01Lab(): JSX.Element {
  const [variant, setVariant] = useState<VariantMode>("01");
  const [itemsText, setItemsText] = useState(PRESET_CARGO);
  const [capacityText, setCapacityText] = useState("10");
  const [guessText, setGuessText] = useState("");
  const [revealed, setRevealed] = useState(false);

  const switchVariant = (v: VariantMode) => {
    setVariant(v);
    setRevealed(false);
    if (v === "01") {
      setItemsText(PRESET_CARGO);
      setCapacityText("10");
    } else if (v === "bounded") {
      setItemsText(PRESET_BOUNDED);
      setCapacityText("10");
    } else {
      setItemsText(PRESET_UNBOUNDED);
      setCapacityText("10");
    }
  };

  const applyCounterexample = () => {
    setVariant("01");
    setItemsText(PRESET_COUNTER);
    setCapacityText("10");
    setRevealed(true);
  };

  const result = useMemo(() => {
    try {
      const cap = parseTargetInput(capacityText);
      if (variant === "01") {
        const items = parseKnapsack01Items(itemsText);
        const bf = bruteForce(items, cap);
        const dpRes = dp(items, cap);
        const greedy = greedyByRatio(items, cap);
        const combos = listAllCombinations(items, cap);
        return { ok: true as const, variant: "01" as const, items, cap, bf, dpRes, greedy, combos };
      }
      if (variant === "bounded") {
        const items = parseBoundedItems(itemsText);
        const res = boundedDp(items, cap);
        return { ok: true as const, variant: "bounded" as const, items, cap, res };
      }
      const items = parseKnapsack01Items(itemsText);
      const res = unboundedDp(items, cap);
      return { ok: true as const, variant: "unbounded" as const, items, cap, res };
    } catch (err) {
      const msg =
        err instanceof KnapsackError
          ? formatKnapsackError(err.code, err.message)
          : "Masukan tidak valid.";
      return { ok: false as const, error: msg };
    }
  }, [variant, itemsText, capacityText]);

  return (
    <section className="kl-card" aria-label="Simulator Knapsack 0/1 dan Varian">
      <h3>Simulator: Knapsack 0/1, Bounded &amp; Unbounded</h3>

      <div className="kl-mode-tabs" role="group" aria-label="Pilih varian knapsack">
        {(
          [
            ["01", "0/1 Knapsack"],
            ["bounded", "Bounded Knapsack"],
            ["unbounded", "Unbounded Knapsack"],
          ] as const
        ).map(([mode, label]) => (
          <button
            key={mode}
            type="button"
            className={`kl-btn ${variant === mode ? "kl-btn-primary" : ""}`}
            aria-pressed={variant === mode}
            onClick={() => switchVariant(mode)}
          >
            {label}
          </button>
        ))}
      </div>

      <ParamPanel title="Parameter Barang & Kapasitas" defaultOpen>
        <div className="kl-field">
          <label htmlFor="k01-items">
            {variant === "bounded"
              ? "Daftar barang (satu per baris: bobot, nilai, stok)"
              : "Daftar barang (satu per baris: bobot, nilai)"}
          </label>
          <textarea
            id="k01-items"
            className="kl-input"
            rows={4}
            value={itemsText}
            onChange={(e) => {
              setItemsText(e.target.value);
              setRevealed(false);
            }}
          />
        </div>

        <div className="kl-field">
          <label htmlFor="k01-cap">Kapasitas W</label>
          <input
            id="k01-cap"
            className="kl-input"
            type="text"
            inputMode="numeric"
            value={capacityText}
            onChange={(e) => {
              setCapacityText(e.target.value);
              setRevealed(false);
            }}
          />
        </div>

        <div className="kl-actions-row">
          <button type="button" className="kl-btn" onClick={applyCounterexample}>
            Contoh Tandingan Greedy-Rasio
          </button>
          <button
            type="button"
            className="kl-btn"
            onClick={() => {
              switchVariant("01");
            }}
          >
            Preset Kargo (B+D = 90)
          </button>
        </div>
      </ParamPanel>

      {!result.ok && (
        <div className="kl-player-narration" role="alert">
          <p className="kl-feedback-bad">{result.error}</p>
        </div>
      )}

      {result.ok && (
        <>
          <div className="kl-card">
            <div className="kl-field">
              <label htmlFor="k01-guess">
                Prediksi dulu: berapa nilai total maksimal yang bisa dicapai?
              </label>
              <input
                id="k01-guess"
                className="kl-input"
                type="text"
                inputMode="numeric"
                placeholder="mis. 90"
                value={guessText}
                onChange={(e) => setGuessText(e.target.value)}
              />
            </div>
            <button
              type="button"
              className="kl-btn kl-btn-primary"
              onClick={() => setRevealed(true)}
            >
              Hitung &amp; Bandingkan Algoritma
            </button>
          </div>

          {revealed && result.variant === "01" && (
            <>
              <div className="kl-player-narration" role="status">
                <p className="kl-feedback-ok">
                  Optimum (Brute Force &amp; DP):{" "}
                  <strong>{result.dpRes.result.bestValue.toString()}</strong> — pola pilih:{" "}
                  <code>{result.dpRes.result.solutions.map((s) => s.join("")).join(", ")}</code>
                </p>
                <p>
                  Greedy-rasio (<strong>heuristik</strong>):{" "}
                  <strong>{result.greedy.result.bestValue.toString()}</strong> (
                  <code>{result.greedy.result.solutions[0]?.join("")}</code>)
                  {result.greedy.result.bestValue < result.dpRes.result.bestValue
                    ? " — Gagal mencapai optimum!"
                    : " — Kebetulan cocok pada contoh ini."}
                </p>
              </div>

              {result.greedy.result.bestValue < result.dpRes.result.bestValue && (
                <Callout variant="kesalahan" title="Heuristik Greedy-Rasio Tidak Optimal">
                  <p>
                    Barang pertama memiliki rasio nilai/bobot tertinggi (60/6 = 10), tetapi
                    memilihnya menyisakan kapasitas 4 yang tidak muat barang lain. Solusi optimal
                    justru mengambil dua barang sisanya (45 + 45 = 90).
                  </p>
                </Callout>
              )}

              {result.combos.length > 0 && (
                <div>
                  <h4>Semua Kombinasi ({result.combos.length} kemungkinan)</h4>
                  <div className="kl-table-wrap" role="region" aria-label="Tabel semua kombinasi">
                    <table className="kl-table">
                      <thead>
                        <tr>
                          <th>Pilihan</th>
                          <th>Bobot</th>
                          <th>Nilai</th>
                          <th>Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {result.combos.map((c, idx) => {
                          const isOpt = c.feasible && c.value === result.dpRes.result.bestValue;
                          return (
                            <tr key={idx} className={isOpt ? "kl-table-highlight" : undefined}>
                              <td>{c.choices.join("")}</td>
                              <td>{c.weight.toString()}</td>
                              <td>{c.value.toString()}</td>
                              <td>{isOpt ? "OPTIMUM" : c.feasible ? "Layak" : "Melebihi W"}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              <CostMeter
                title="Perbandingan Operasi (0/1 Knapsack)"
                entries={[
                  {
                    label: "Greedy (heuristik)",
                    operations: result.greedy.stats.operations,
                    tone: "neutral",
                  },
                  { label: "DP (n·W)", operations: result.dpRes.stats.operations, tone: "private" },
                  {
                    label: "Brute Force (2ⁿ)",
                    operations: result.bf.stats.operations,
                    tone: "public",
                  },
                ]}
              />
            </>
          )}

          {revealed && (result.variant === "bounded" || result.variant === "unbounded") && (
            <div className="kl-player-narration" role="status">
              <p className="kl-feedback-ok">
                Nilai optimal ({result.variant}):{" "}
                <strong>{result.res.result.bestValue.toString()}</strong> — jumlah per barang:{" "}
                <code>[{result.res.result.solution.join(", ")}]</code> (operasi DP:{" "}
                {result.res.stats.operations.toString()})
              </p>
            </div>
          )}
        </>
      )}
    </section>
  );
}
