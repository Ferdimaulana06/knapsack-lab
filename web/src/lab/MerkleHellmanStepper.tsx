import { useMemo, useState, type JSX } from "react";
import { BitRow } from "../components/BitRow";
import { BlockRuler } from "../components/BlockRuler";
import { Callout } from "../components/Callout";
import { CostMeter } from "../components/CostMeter";
import { NumberView } from "../components/NumberView";
import { ParamPanel } from "../components/ParamPanel";
import { StepPlayer } from "../components/StepPlayer";
import { formatKnapsackError } from "../content/strings";
import { KnapsackError } from "../core/errors";
import { LIMITS } from "../core/limits";
import { decryptBlock, encryptBlock, generateKeys, makePublicKey } from "../core/merkle-hellman";
import { checkKeyConditions, runExploreBrokenQDemo } from "./merkle-hellman-model";
import { parseSequenceInput, parseTargetInput } from "./superincreasing-model";

export function MerkleHellmanStepper(): JSX.Element {
  const [exploreMode, setExploreMode] = useState(false);
  const [wText, setWText] = useState("2, 3, 7, 14, 30");
  const [qText, setQText] = useState("61");
  const [rText, setRText] = useState("17");
  const [bits, setBits] = useState("10110");
  const [randN, setRandN] = useState(6);

  const parsed = useMemo(() => {
    try {
      const w = parseSequenceInput(wText);
      const q = parseTargetInput(qText);
      const r = parseTargetInput(rText);
      return { ok: true as const, w, q, r };
    } catch (err) {
      const msg =
        err instanceof KnapsackError
          ? formatKnapsackError(err.code, err.message)
          : "Parameter tidak valid.";
      return { ok: false as const, error: msg };
    }
  }, [wText, qText, rText]);

  const normalizedBits = useMemo(() => {
    if (!parsed.ok) return bits;
    const n = parsed.w.length;
    if (bits.length === n) return bits;
    return bits.slice(0, n).padEnd(n, "0");
  }, [parsed, bits]);

  const conditions = useMemo(() => {
    if (!parsed.ok) return [];
    return checkKeyConditions(parsed.w, parsed.q, parsed.r);
  }, [parsed]);

  const allConditionsOk = conditions.length > 0 && conditions.every((c) => c.ok);

  const cycle = useMemo(() => {
    if (!parsed.ok) return null;
    if (allConditionsOk) {
      try {
        const pubTrace = makePublicKey(parsed.w, parsed.q, parsed.r);
        const encTrace = encryptBlock(normalizedBits, pubTrace.result);
        const decTrace = decryptBlock(encTrace.result, parsed.w, parsed.q, parsed.r);
        return { kind: "valid" as const, pubTrace, encTrace, decTrace };
      } catch (err) {
        const msg =
          err instanceof KnapsackError
            ? formatKnapsackError(err.code, err.message)
            : "Gagal menjalankan siklus.";
        return { kind: "error" as const, error: msg };
      }
    }
    if (exploreMode) {
      try {
        const broken = runExploreBrokenQDemo(parsed.w, parsed.q, parsed.r, normalizedBits);
        return { kind: "broken" as const, broken };
      } catch (err) {
        const msg =
          err instanceof KnapsackError
            ? formatKnapsackError(err.code, err.message)
            : "Parameter eksplor tidak dapat dihitung.";
        return { kind: "error" as const, error: msg };
      }
    }
    return {
      kind: "invalid" as const,
      error: "Salah satu syarat kunci gagal. Perbaiki parameter atau aktifkan Mode Eksplor.",
    };
  }, [parsed, allConditionsOk, exploreMode, normalizedBits]);

  const handleGenerateRandom = () => {
    const safeN = Math.max(LIMITS.MIN_KEY_N, Math.min(12, randN));
    const gen = generateKeys(safeN, 6).result;
    setWText(gen.privateKey.map((x) => x.toString()).join(", "));
    setQText(gen.q.toString());
    setRText(gen.r.toString());
    setBits("1".repeat(Math.ceil(safeN / 2)).padEnd(safeN, "0"));
  };

  const applyBrokenQPreset = () => {
    setExploreMode(true);
    setWText("2, 3, 7, 14, 30");
    setQText("50");
    setRText("17");
    setBits("11111");
  };

  const resetGuided = () => {
    setExploreMode(false);
    setWText("2, 3, 7, 14, 30");
    setQText("61");
    setRText("17");
    setBits("10110");
  };

  const toggleBit = (idx: number) => {
    setBits(
      normalizedBits
        .split("")
        .map((ch, i) => (i === idx ? (ch === "1" ? "0" : "1") : ch))
        .join(""),
    );
  };

  return (
    <section className="kl-card" aria-label="Simulator Merkle-Hellman Stepper">
      <h3>Simulator: Siklus Lengkap Merkle–Hellman</h3>

      <p className="edu-banner" role="note">
        <strong>Hanya untuk belajar.</strong> Merkle–Hellman sudah terbukti tidak aman. Jangan
        masukkan data rahasia.
      </p>

      <div className="kl-mode-tabs" role="group" aria-label="Mode simulator Merkle-Hellman">
        <button
          type="button"
          className={`kl-btn ${!exploreMode ? "kl-btn-primary" : ""}`}
          aria-pressed={!exploreMode}
          onClick={resetGuided}
        >
          Mode Terpandu (Contoh 5-bit)
        </button>
        <button
          type="button"
          className={`kl-btn ${exploreMode ? "kl-btn-primary" : ""}`}
          aria-pressed={exploreMode}
          onClick={() => setExploreMode(true)}
        >
          Mode Eksplor
        </button>
      </div>

      <ParamPanel title="Parameter Kunci (W, q, r) & Pembangkit Acak" defaultOpen>
        <div className="kl-field">
          <label htmlFor="mh-w">Kunci Privat W (pisahkan dengan koma)</label>
          <input
            id="mh-w"
            className="kl-input"
            type="text"
            value={wText}
            onChange={(e) => setWText(e.target.value)}
          />
        </div>
        <div className="kl-field">
          <label htmlFor="mh-q">Modulus q</label>
          <input
            id="mh-q"
            className="kl-input"
            type="text"
            inputMode="numeric"
            value={qText}
            onChange={(e) => setQText(e.target.value)}
          />
        </div>
        <div className="kl-field">
          <label htmlFor="mh-r">Pengali r</label>
          <input
            id="mh-r"
            className="kl-input"
            type="text"
            inputMode="numeric"
            value={rText}
            onChange={(e) => setRText(e.target.value)}
          />
        </div>

        <div className="kl-actions-row">
          <label className="kl-checkbox-row" htmlFor="mh-randn">
            <span>Panjang n acak:</span>
            <input
              id="mh-randn"
              className="kl-input"
              type="number"
              min={LIMITS.MIN_KEY_N}
              max={12}
              value={randN}
              onChange={(e) => setRandN(Number(e.target.value))}
            />
          </label>
          <button type="button" className="kl-btn" onClick={handleGenerateRandom}>
            Bangkitkan Kunci Acak (CSPRNG)
          </button>
          <button type="button" className="kl-btn" onClick={applyBrokenQPreset}>
            Coba q Terlalu Kecil (q = 50 ≤ 56)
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
          <h4>[1] Pemeriksaan Syarat Kunci</h4>
          <ul className="kl-status-list">
            {conditions.map((c) => (
              <li
                key={c.id}
                className={`kl-status-item ${c.ok ? "kl-status-ok" : "kl-status-bad"}`}
              >
                <strong>{c.ok ? "[OK]" : "[GAGAL]"}</strong> {c.label} —{" "}
                <span className="mono">{c.detail}</span>
              </li>
            ))}
          </ul>

          <h4>[2] Pesan Biner (ketuk bit untuk mengubah)</h4>
          <BitRow bits={normalizedBits} interactive onToggle={toggleBit} />

          {(cycle?.kind === "invalid" || cycle?.kind === "error") && (
            <div className="kl-player-narration" role="alert">
              <p className="kl-feedback-bad">{cycle.error}</p>
            </div>
          )}

          {cycle?.kind === "broken" && (
            <Callout variant="kesalahan" title="Dekripsi Gagal karena q ≤ Σwᵢ!">
              <p>
                Kunci publik terhitung: <code>[{cycle.broken.publicKey.join(", ")}]</code>.
                Ciphertext <code>C = {cycle.broken.ciphertext.toString()}</code>,{" "}
                <code>r⁻¹ = {cycle.broken.rInv.toString()}</code>,{" "}
                <code>C′ = {cycle.broken.transformed.toString()}</code>.
              </p>
              <p>
                Hasil dekripsi: <code>{cycle.broken.recoveredBits}</code> (sisa{" "}
                <code>{cycle.broken.remaining.toString()}</code>) ≠ pesan asli{" "}
                <code>{normalizedBits}</code>! Karena <code>q ≤ Σwᵢ</code>, penjumlahan privat
                terpotong modulo q.
              </p>
            </Callout>
          )}

          {cycle?.kind === "valid" && (
            <>
              <h4>[3] Kunci Publik B = r·W mod q</h4>
              <NumberView
                label="Public Key B"
                value={`[${cycle.pubTrace.result.map((x) => x.toString()).join(", ")}]`}
              />
              <BlockRuler
                values={cycle.pubTrace.result}
                tone="public"
                labels={cycle.pubTrace.result.map((_, i) => `b${i + 1}`)}
                caption="Kunci publik B tampak acak"
              />

              <h4>[4] Enkripsi Bit demi Bit → C = {cycle.encTrace.result.toString()}</h4>
              <StepPlayer
                trace={cycle.encTrace}
                title="Langkah Enkripsi"
                formatNarrative={(step, idx) => {
                  const s = step.state;
                  return `Bit m${idx + 1} = ${String(s.bit)}: ${s.bit === "1" ? `ambil b${idx + 1}=${String(s.b)}` : `lewati b${idx + 1}`}, jumlah C = ${String(s.sumAfter)}.`;
                }}
                renderStepVisual={(step) => {
                  const idx = typeof step.state.index === "number" ? step.state.index : undefined;
                  return (
                    <BlockRuler
                      values={cycle.pubTrace.result}
                      tone="public"
                      activeIndices={idx !== undefined ? [idx] : []}
                      labels={cycle.pubTrace.result.map((_, i) => `b${i + 1}`)}
                    />
                  );
                }}
              />

              <h4>[5] Dekripsi dengan Trapdoor (q, r)</h4>
              <div className="kl-player-narration">
                <p>
                  1. Invers modular: <code>r⁻¹ = {cycle.decTrace.result.rInv.toString()}</code>
                </p>
                <p>
                  2. Transformasi: <code>C × r⁻¹ = {cycle.decTrace.result.product.toString()}</code>{" "}
                  →{" "}
                  <code>
                    C′ = {cycle.decTrace.result.transformed.toString()} (mod {parsed.q.toString()})
                  </code>
                </p>
                <p className="kl-feedback-ok">
                  3. Pesan pulih: <code>{cycle.decTrace.result.bits}</code> (cocok dengan{" "}
                  <code>{normalizedBits}</code>)
                </p>
              </div>

              <BlockRuler
                values={[cycle.decTrace.result.product, cycle.decTrace.result.transformed]}
                tone="private"
                modulo={parsed.q}
                labels={["C·r⁻¹", "C′"]}
                caption="Lipat modulo C·r⁻¹ terhadap kelipatan q"
              />

              <StepPlayer
                trace={cycle.decTrace}
                title="Langkah Dekripsi (Trapdoor + Greedy)"
                formatNarrative={(step, idx) => {
                  if (step.id === "decrypt.trapdoor") {
                    return `Langkah ${idx + 1}: Hitung C′ = ${String(step.state.ciphertext)} × ${String(step.state.rInv)} mod ${String(step.state.q)} = ${String(step.state.transformed)}.`;
                  }
                  const s = step.state;
                  return `Langkah ${idx + 1}: Cek w=${String(s.element)} terhadap sisa ${String(s.remainingBefore)} → ${s.taken ? "ambil (bit 1)" : "lewati (bit 0)"}, sisa ${String(s.remainingAfter)}.`;
                }}
              />

              <CostMeter
                title={`Pemilik Kunci vs Penyerang Brute Force (n = ${parsed.w.length})`}
                entries={[
                  {
                    label: "Pemilik kunci (greedy)",
                    operations: cycle.decTrace.stats.operations,
                    tone: "private",
                  },
                  {
                    label: `Penyerang (2^${parsed.w.length})`,
                    operations: 1n << BigInt(Math.min(parsed.w.length, 60)),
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
