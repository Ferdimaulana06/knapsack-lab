import { useMemo, useState, type JSX } from "react";
import { BitRow } from "../components/BitRow";
import { BlockRuler } from "../components/BlockRuler";
import { Callout } from "../components/Callout";
import { encryptBlock, makePublicKey } from "../core/merkle-hellman";
import { solve } from "../core/superincreasing";

const W_DEMO = [2n, 3n, 7n, 14n, 30n] as const;
const Q_DEMO = 61n;
const R_DEMO = 17n;

export function MulaiFlow(): JSX.Element {
  const [step, setStep] = useState(1);
  const [guessBits, setGuessBits] = useState("00000");
  const [attackGuess, setAttackGuess] = useState("00000");

  const publicKey = useMemo(() => makePublicKey(W_DEMO, Q_DEMO, R_DEMO).result, []);
  const greedyRes = useMemo(() => solve(W_DEMO, 23n), []);
  const cipher147 = useMemo(() => encryptBlock("10110", publicKey).result, [publicKey]);

  const sumBits = (arr: readonly bigint[], bits: string): bigint => {
    let total = 0n;
    for (let i = 0; i < arr.length; i++) {
      if (bits[i] === "1") total += arr[i]!;
    }
    return total;
  };

  const toggle = (setter: (fn: (p: string) => string) => void, idx: number) => {
    setter((prev) =>
      prev
        .split("")
        .map((ch, i) => (i === idx ? (ch === "1" ? "0" : "1") : ch))
        .join(""),
    );
  };

  return (
    <section className="kl-card" aria-label="Alur Cepat 5 Menit">
      <p className="kl-player-counter">Langkah {step} dari 6</p>

      {step === 1 && (
        <div>
          <h2>1. Tebak Dulu: Bentuk Angka 23</h2>
          <p>
            Diberikan deret <strong>&#123;2, 3, 7, 14, 30&#125;</strong>. Ketuk bit di bawah untuk
            memilih angka yang jumlahnya tepat <strong>23</strong>:
          </p>
          <BlockRuler
            values={W_DEMO}
            tone="private"
            target={23n}
            labels={["2", "3", "7", "14", "30"]}
          />
          <BitRow bits={guessBits} interactive onToggle={(i) => toggle(setGuessBits, i)} />
          <p className="mono">
            Jumlah pilihanmu: <strong>{sumBits(W_DEMO, guessBits).toString()}</strong> / 23
          </p>
        </div>
      )}

      {step === 2 && (
        <div>
          <h2>2. Greedy Menyelesaikannya Seketika</h2>
          <p>
            Karena tiap elemen lebih besar dari jumlah semua elemen sebelumnya (
            <em>superincreasing</em>
            ), cukup cek dari kanan ke kiri (<code>30 → 2</code>): 30 lewati, 14 ambil (sisa 9), 7
            ambil (sisa 2), 3 lewati, 2 ambil (sisa 0) → bit <strong>{greedyRes.result}</strong> (5
            operasi).
          </p>
          <BlockRuler values={W_DEMO} tone="private" target={23n} activeIndices={[0, 2, 3]} />
        </div>
      )}

      {step === 3 && (
        <div>
          <h2>3. Disamarkan Menjadi Kunci Publik</h2>
          <p>
            Pemilik kunci memilih <code>q = 61</code> dan <code>r = 17</code>, lalu menghitung{" "}
            <code>bᵢ = 17·wᵢ mod 61</code>. Hasilnya tampak acak:{" "}
            <strong>&#123;{publicKey.map((x) => x.toString()).join(", ")}&#125;</strong>.
          </p>
          <BlockRuler
            values={publicKey}
            tone="public"
            labels={["34", "51", "58", "55", "22"]}
            caption="Kunci publik hasil transformasi modular"
          />
        </div>
      )}

      {step === 4 && (
        <div>
          <h2>4. Enkripsi Pesan 5-Bit (10110)</h2>
          <p>
            Pengirim menjumlahkan elemen kunci publik pada posisi bit <code>1</code>:
          </p>
          <p className="mono">
            34 + 58 + 55 = <strong>{cipher147.toString()}</strong>
          </p>
          <p>Penerima sah tinggal mengalikan 147 × 18 mod 61 = 23, lalu jalankan greedy lagi!</p>
        </div>
      )}

      {step === 5 && (
        <div>
          <h2>5. Coba Tebak Balik Tanpa Kunci Privat</h2>
          <p>
            Anda hanya tahu kunci publik <strong>&#123;34, 51, 58, 55, 22&#125;</strong> dan
            ciphertext <strong>147</strong>. Coba cari bit aslinya tanpa tahu <code>W, q, r</code>:
          </p>
          <BitRow bits={attackGuess} interactive onToggle={(i) => toggle(setAttackGuess, i)} />
          <p className="mono">
            Jumlah tebakan: <strong>{sumBits(publicKey, attackGuess).toString()}</strong> / 147
            {sumBits(publicKey, attackGuess) === 147n ? " — Ketemu!" : ""}
          </p>
        </div>
      )}

      {step === 6 && (
        <div>
          <h2>6. Mengapa Sistem Ini Tetap Bisa Dibongkar?</h2>
          <Callout variant="kesalahan" title="Merkle–Hellman versi dasar tidak aman">
            <p>
              Untuk kunci publik ini, terdapat <strong>1.623 kunci setara</strong> di bawah{" "}
              <code>q′ &lt; 2000</code> yang semuanya bisa mendekripsi pesan tanpa tahu kunci asli.
              Pada ukuran besar, metode Shamir maupun reduksi lattice (LLL) mematahkan versi dasar.
            </p>
          </Callout>
          <p>
            <a className="kl-btn kl-btn-primary" href="/belajar">
              Lanjut Belajar Bab 01–08
            </a>
          </p>
        </div>
      )}

      <div className="kl-actions-row">
        <button
          type="button"
          className="kl-btn"
          disabled={step <= 1}
          onClick={() => setStep((s) => Math.max(1, s - 1))}
        >
          Langkah Sebelumnya
        </button>
        <button
          type="button"
          className="kl-btn kl-btn-primary"
          disabled={step >= 6}
          onClick={() => setStep((s) => Math.min(6, s + 1))}
        >
          Langkah Berikutnya
        </button>
      </div>
    </section>
  );
}
