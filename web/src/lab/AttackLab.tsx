import { useMemo, useState, type JSX } from "react";
import { BitRow } from "../components/BitRow";
import { CostMeter } from "../components/CostMeter";
import { density, type EquivalentKey } from "../core/attacks";
import { LIMITS } from "../core/limits";
import { decryptBlock, encryptBlock, makePublicKey } from "../core/merkle-hellman";
import { useAttackWorker } from "./useAttackWorker";

const B_DEMO = [34n, 51n, 58n, 55n, 22n];
const C_DEMO = 147n;

const W16 = [
  2n,
  5n,
  11n,
  25n,
  53n,
  110n,
  225n,
  460n,
  930n,
  1870n,
  3750n,
  7510n,
  15030n,
  30070n,
  60150n,
  120310n,
];
const BITS16 = "1011001010011010";
const LLL_LOW_PUB = makePublicKey(W16, 4294967311n, 1234567891n).result;
const LLL_LOW_C = encryptBlock(BITS16, LLL_LOW_PUB).result;
const LLL_HIGH_PUB = makePublicKey(W16, 262147n, 131071n).result;
const LLL_HIGH_C = encryptBlock(BITS16, LLL_HIGH_PUB).result;

export function AttackLab(): JSX.Element {
  const [guessBits, setGuessBits] = useState("00000");
  const [sliderN, setSliderN] = useState(14);
  const [eqKeys, setEqKeys] = useState<EquivalentKey[]>([]);
  const [eqStats, setEqStats] = useState<{ ops: bigint; ms: number } | null>(null);
  const [bfResult, setBfResult] = useState<{ sol: string[]; ops: bigint; ms: number } | null>(null);
  const [mitmResult, setMitmResult] = useState<{ sol: string[]; ops: bigint; ms: number } | null>(
    null,
  );
  const [lllResult, setLllResult] = useState<{
    label: string;
    sol: string[];
    density: number;
    ops: bigint;
    ms: number;
  } | null>(null);
  const [lllLabel, setLllLabel] = useState<string>("");
  const [decryptedViaEq, setDecryptedViaEq] = useState<string | null>(null);

  const worker = useAttackWorker();

  const manualSum = useMemo(() => {
    let total = 0n;
    for (let i = 0; i < B_DEMO.length; i++) {
      if (guessBits[i] === "1") total += B_DEMO[i]!;
    }
    return total;
  }, [guessBits]);

  const demoDensity = useMemo(() => density(B_DEMO), []);

  // Capture results when worker finishes
  const last = worker.state.lastResult;
  if (last && !worker.state.running) {
    if (last.job === "equivalentKeys" && last.equivalentKeys && eqStats === null) {
      setEqKeys(last.equivalentKeys);
      setEqStats({ ops: last.operations, ms: last.elapsedMs });
    } else if (last.job === "bruteForce" && last.solutions && bfResult === null) {
      setBfResult({ sol: last.solutions, ops: last.operations, ms: last.elapsedMs });
    } else if (last.job === "mitm" && last.solutions && mitmResult === null) {
      setMitmResult({ sol: last.solutions, ops: last.operations, ms: last.elapsedMs });
    } else if (last.job === "lll" && last.solutions && lllResult === null) {
      setLllResult({
        label: lllLabel,
        sol: last.solutions,
        density: last.density ?? 0,
        ops: last.operations,
        ms: last.elapsedMs,
      });
    }
  }

  const toggleBit = (idx: number) => {
    setGuessBits((prev) =>
      prev
        .split("")
        .map((ch, i) => (i === idx ? (ch === "1" ? "0" : "1") : ch))
        .join(""),
    );
  };

  const runBruteForce = () => {
    setBfResult(null);
    worker.start({
      type: "start",
      job: "bruteForce",
      params: { publicKey: B_DEMO, ciphertext: C_DEMO, maxN: LIMITS.MAX_BRUTE_FORCE_N },
    });
  };

  const runMitm = () => {
    setMitmResult(null);
    worker.start({
      type: "start",
      job: "mitm",
      params: { publicKey: B_DEMO, ciphertext: C_DEMO, maxN: LIMITS.MAX_MITM_N },
    });
  };

  const runLll = (mode: "low" | "high") => {
    setLllResult(null);
    setLllLabel(mode === "low" ? "16-bit kepadatan rendah" : "16-bit kepadatan tinggi");
    worker.start({
      type: "start",
      job: "lll",
      params:
        mode === "low"
          ? { publicKey: LLL_LOW_PUB, target: LLL_LOW_C, maxN: LIMITS.MAX_LLL_N }
          : { publicKey: LLL_HIGH_PUB, target: LLL_HIGH_C, maxN: LIMITS.MAX_LLL_N },
    });
  };

  const runEquivalentKeys = () => {
    setEqKeys([]);
    setEqStats(null);
    setDecryptedViaEq(null);
    worker.start({
      type: "start",
      job: "equivalentKeys",
      params: { publicKey: B_DEMO, qMax: LIMITS.DEFAULT_EQUIV_Q_MAX },
    });
  };

  const decryptWithFirstEqKey = () => {
    const first = eqKeys[0];
    if (!first) return;
    const order = first.w
      .map((_, idx) => idx)
      .sort((a, b) => (first.w[a]! < first.w[b]! ? -1 : first.w[a]! > first.w[b]! ? 1 : 0));
    const wSorted = order.map((idx) => first.w[idx]!);
    const bitsSorted = decryptBlock(C_DEMO, wSorted, first.q, first.r).result.bits;
    const recovered = new Array<string>(first.w.length).fill("0");
    for (let pos = 0; pos < order.length; pos++) {
      recovered[order[pos]!] = bitsSorted[pos]!;
    }
    setDecryptedViaEq(recovered.join(""));
  };

  return (
    <section className="kl-card" aria-label="Attack Lab Merkle-Hellman">
      <h3>Attack Lab: Membongkar Kunci Publik Tanpa Kunci Privat</h3>

      <p className="edu-banner" role="note">
        <strong>Hanya untuk belajar.</strong> Merkle–Hellman sudah terbukti tidak aman. Jangan
        masukkan data rahasia.
      </p>

      {/* 1. Coba Manual */}
      <div className="kl-card">
        <h4>1. Coba Manual (Kunci Publik B = &#123;34, 51, 58, 55, 22&#125;, C = 147)</h4>
        <p>Tebak kombinasi elemen kunci publik yang jumlahnya tepat 147:</p>
        <BitRow bits={guessBits} interactive onToggle={toggleBit} />
        <p className="mono">
          Jumlah tebakan: <strong>{manualSum.toString()}</strong> / 147{" "}
          {manualSum === C_DEMO ? "— Cocok!" : ""}
        </p>
      </div>

      {/* 2. Brute Force & Slider */}
      <div className="kl-card">
        <h4>2. Serangan Brute Force (Web Worker)</h4>
        <div className="kl-field">
          <label htmlFor="atk-slider">
            Simulasi skala n = <strong>{sliderN}</strong> (batas bawaan n ≤{" "}
            {LIMITS.DEFAULT_BRUTE_FORCE_N}, maks {LIMITS.MAX_BRUTE_FORCE_N})
          </label>
          <input
            id="atk-slider"
            type="range"
            min={4}
            max={LIMITS.MAX_BRUTE_FORCE_N}
            value={sliderN}
            onChange={(e) => setSliderN(Number(e.target.value))}
          />
          {sliderN > LIMITS.DEFAULT_BRUTE_FORCE_N && (
            <p className="kl-feedback-bad">
              Peringatan: n &gt; {LIMITS.DEFAULT_BRUTE_FORCE_N} sangat berat di perangkat mobile.
            </p>
          )}
        </div>

        <CostMeter
          title={`Operasi Brute Force vs Greedy pada n = ${sliderN}`}
          entries={[
            { label: "Pemilik kunci (n)", operations: BigInt(sliderN), tone: "private" },
            {
              label: `Brute Force (2^${sliderN})`,
              operations: 1n << BigInt(sliderN),
              tone: "public",
            },
          ]}
        />

        <div className="kl-actions-row">
          <button
            type="button"
            className="kl-btn kl-btn-primary"
            disabled={worker.state.running}
            onClick={runBruteForce}
          >
            Jalankan Brute Force pada C = 147
          </button>
          {worker.state.running && (
            <button type="button" className="kl-btn" onClick={worker.cancel}>
              Batal
            </button>
          )}
        </div>

        {bfResult && (
          <p className="kl-feedback-ok" role="status">
            Brute Force menemukan: <code>{bfResult.sol.join(", ")}</code> ({bfResult.ops.toString()}{" "}
            operasi, {bfResult.ms} ms).
          </p>
        )}
      </div>

      {/* 3. Meet-in-the-Middle */}
      <div className="kl-card">
        <h4>3. Meet-in-the-Middle (O(2^(n/2)) Waktu &amp; Memori)</h4>
        <p>
          Membagi kunci menjadi dua bagian kiri &amp; kanan sehingga pencarian turun dari 2ⁿ menjadi
          sekitar 2^(n/2) dengan menukar ruang memori.
        </p>
        <button
          type="button"
          className="kl-btn kl-btn-primary"
          disabled={worker.state.running}
          onClick={runMitm}
        >
          Jalankan MITM pada C = 147
        </button>
        {mitmResult && (
          <p className="kl-feedback-ok" role="status">
            MITM menemukan: <code>{mitmResult.sol.join(", ")}</code> ({mitmResult.ops.toString()}{" "}
            operasi, {mitmResult.ms} ms).
          </p>
        )}
      </div>

      {/* 4. Equivalent Keys */}
      <div className="kl-card">
        <h4>4. Pencarian Kunci Setara (Ilustrasi Ide Shamir)</h4>
        <p>
          Tanpa mengetahui W = &#123;2, 3, 7, 14, 30&#125;, q = 61, r = 17, kita mencari pasangan
          (q′, r′) dengan q′ &lt; 2000 yang menghasilkan deret w′ superincreasing.
        </p>

        <div className="kl-actions-row">
          <button
            type="button"
            className="kl-btn kl-btn-primary"
            disabled={worker.state.running}
            onClick={runEquivalentKeys}
          >
            Cari Kunci Setara (q′ &lt; 2000)
          </button>
          {worker.state.running && worker.state.activeJob === "equivalentKeys" && (
            <button type="button" className="kl-btn" onClick={worker.cancel}>
              Batal Pencarian
            </button>
          )}
        </div>

        {worker.state.running && worker.state.progress && (
          <p className="mono" role="status">
            Progres Worker: {worker.state.progress.done.toString()} /{" "}
            {worker.state.progress.total.toString()}
          </p>
        )}

        {worker.state.cancelled && (
          <p className="kl-feedback-bad" role="status">
            Pencarian dibatalkan oleh pengguna.
          </p>
        )}

        {worker.state.error && (
          <p className="kl-feedback-bad" role="alert">
            {worker.state.error}
          </p>
        )}

        {eqStats && (
          <div role="status">
            <p className="kl-feedback-ok">
              Ditemukan <strong>{eqKeys.length}</strong> kunci setara (dalam {eqStats.ms} ms,{" "}
              {eqStats.ops.toString()} kandidat diperiksa).
            </p>
            <p className="kl-numview-label">
              Ini ilustrasi <strong>ide</strong> Shamir (trapdoor setara), bukan algoritma
              polinomial aslinya [ref:shamir1984].
            </p>

            <h5>10 Kunci Setara Pertama:</h5>
            <ul>
              {eqKeys.slice(0, 10).map((k, idx) => (
                <li key={idx} className="mono">
                  q′={k.q.toString()}, r′={k.r.toString()}, w′=[
                  {k.w.map((x) => x.toString()).join(", ")}]
                </li>
              ))}
            </ul>

            <button type="button" className="kl-btn kl-btn-primary" onClick={decryptWithFirstEqKey}>
              Dekripsi C = 147 dengan Kunci Setara #1
            </button>

            {decryptedViaEq && (
              <p className="kl-feedback-ok" role="status">
                Berhasil mendekripsi dengan kunci setara #1: <code>{decryptedViaEq}</code>!
              </p>
            )}
          </div>
        )}
      </div>

      {/* 5. Density & Lattice (LLL) */}
      <div className="kl-card">
        <h4>5. Kepadatan (Density) &amp; Serangan Lattice (LLL)</h4>
        <p className="mono">
          Kepadatan d = n / log₂(max(B)) untuk B contoh = <strong>{demoDensity.toFixed(3)}</strong>
        </p>
        <p>
          Reduksi basis lattice LLL (aritmetika rasional eksak <code>BigInt</code> di Web Worker)
          efektif pada kepadatan rendah (d &lt; 0,646 untuk basis Lagarias–Odlyzko), tetapi{" "}
          <strong>dapat gagal</strong> pada kepadatan tinggi meski solusi ada [ref:lo1985].
        </p>
        <div className="kl-actions-row">
          <button
            type="button"
            className="kl-btn kl-btn-primary"
            disabled={worker.state.running}
            onClick={() => runLll("low")}
          >
            Uji LLL 16-bit (Kepadatan Rendah)
          </button>
          <button
            type="button"
            className="kl-btn"
            disabled={worker.state.running}
            onClick={() => runLll("high")}
          >
            Uji LLL 16-bit (Kepadatan Tinggi)
          </button>
        </div>
        {lllResult && (
          <div className="kl-player-narration" role="status">
            <p className={lllResult.sol.length > 0 ? "kl-feedback-ok" : "kl-feedback-bad"}>
              <strong>{lllResult.label}</strong> (d = {lllResult.density.toFixed(3)}):{" "}
              {lllResult.sol.length > 0
                ? `Berhasil menemukan ${lllResult.sol.join(", ")}`
                : "Gagal menemukan bit target (kepadatan terlalu tinggi untuk basis LO85)"}{" "}
              · {lllResult.ops.toString()} langkah Lovasz · {lllResult.ms} ms.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
