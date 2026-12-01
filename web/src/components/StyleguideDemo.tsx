import { useMemo, useState, type JSX } from "react";
import { makePublicKey } from "../core/merkle-hellman";
import { solve } from "../core/superincreasing";
import { BitRow } from "./BitRow";
import { BlockRuler } from "./BlockRuler";
import { Callout } from "./Callout";
import { CostMeter } from "./CostMeter";
import { NumberView } from "./NumberView";
import { ParamPanel } from "./ParamPanel";
import { PredictPrompt } from "./PredictPrompt";
import { QuizCard } from "./QuizCard";
import { StepPlayer } from "./StepPlayer";

const W_DEMO = [2n, 3n, 7n, 14n, 30n] as const;
const Q_DEMO = 61n;
const R_DEMO = 17n;

export function StyleguideDemo(): JSX.Element {
  const [bits, setBits] = useState("10110");

  const publicKey = useMemo(() => makePublicKey(W_DEMO, Q_DEMO, R_DEMO).result, []);
  const greedyTrace = useMemo(() => solve(W_DEMO, 23n), []);
  const products = useMemo(() => W_DEMO.map((w) => w * R_DEMO), []);

  const costEntries = useMemo(() => {
    const entries = [];
    for (const n of [5, 10, 16, 20, 24]) {
      entries.push({
        label: `Greedy n=${n}`,
        operations: BigInt(n),
        tone: "private" as const,
      });
      entries.push({
        label: `Brute Force n=${n}`,
        operations: 1n << BigInt(n),
        tone: "public" as const,
      });
    }
    return entries;
  }, []);

  const toggleBit = (index: number) => {
    setBits((prev) =>
      prev
        .split("")
        .map((ch, i) => (i === index ? (ch === "1" ? "0" : "1") : ch))
        .join(""),
    );
  };

  return (
    <div>
      <h2>1. BlockRuler — Privat vs Publik &amp; Lipat-Modulo</h2>
      <p>Kunci privat superincreasing W = &#123;2, 3, 7, 14, 30&#125; terhadap target S = 23:</p>
      <BlockRuler
        values={W_DEMO}
        tone="private"
        target={23n}
        labels={["w₁", "w₂", "w₃", "w₄", "w₅"]}
        caption="Deret superincreasing privat W"
      />

      <p>Perkalian r·W sebelum modulo (r = 17, penanda kelipatan q = 61):</p>
      <BlockRuler
        values={products}
        tone="public"
        modulo={Q_DEMO}
        labels={["17·w₁", "17·w₂", "17·w₃", "17·w₄", "17·w₅"]}
        caption="Perkalian modular sebelum dilipat modulo q = 61"
      />

      <p>Kunci publik B = &#123;34, 51, 58, 55, 22&#125; setelah modulo q = 61:</p>
      <BlockRuler
        values={publicKey}
        tone="public"
        labels={["b₁", "b₂", "b₃", "b₄", "b₅"]}
        caption="Kunci publik B tampak acak"
      />

      <h2>2. StepPlayer — Trace Greedy (Target 23)</h2>
      <StepPlayer
        trace={greedyTrace}
        title="Greedy pada W = {2, 3, 7, 14, 30}, Target = 23"
        renderStepVisual={(step) => {
          const idx = typeof step.state.index === "number" ? step.state.index : undefined;
          const rem =
            typeof step.state.remainingAfter === "bigint" ? step.state.remainingAfter : 0n;
          return (
            <BlockRuler
              values={W_DEMO}
              tone="private"
              target={rem}
              activeIndices={idx !== undefined ? [idx] : []}
              labels={["w₁", "w₂", "w₃", "w₄", "w₅"]}
            />
          );
        }}
      />

      <h2>3. BitRow — Mode Eksplor Interaktif</h2>
      <BitRow bits={bits} interactive onToggle={toggleBit} />

      <h2>4. NumberView — Angka Besar &amp; Tombol Salin</h2>
      <NumberView
        label="Contoh bilangan besar (64+ digit)"
        value="123456789012345678901234567890123456789012345678901234567890123456789"
      />

      <h2>5. CostMeter — Greedy vs Brute Force (n = 5…24)</h2>
      <CostMeter entries={costEntries} />

      <h2>6. ParamPanel, Callout, PredictPrompt, QuizCard</h2>
      <ParamPanel title="Parameter Kunci Contoh (ketuk untuk buka)" defaultOpen={false}>
        <p className="mono">W = [2, 3, 7, 14, 30], q = 61, r = 17</p>
      </ParamPanel>

      <Callout variant="perhatikan">
        <p>
          Setiap elemen deret superincreasing lebih besar daripada jumlah seluruh elemen sebelumnya.
        </p>
      </Callout>

      <Callout variant="kesalahan">
        <p>Mengira NP-complete berarti setiap contoh persoalan pasti sulit dipecahkan.</p>
      </Callout>

      <Callout variant="coba">
        <p>Ubah bit pada BitRow di atas dan amati bagaimana pilihan elemen berubah.</p>
      </Callout>

      <PredictPrompt
        question="Dari {2, 3, 7, 14, 30}, angka mana yang dijumlahkan untuk mendapat 23?"
        options={["14 + 7 + 2", "14 + 3 + 2", "30 - 7"]}
        answer="14 + 7 + 2 = 23 (bit 10110)"
        explanation="Greedy memeriksa dari elemen terbesar: 30 > 23 (lewati), 14 ≤ 23 (ambil, sisa 9), 7 ≤ 9 (ambil, sisa 2), 3 > 2 (lewati), 2 ≤ 2 (ambil, sisa 0)."
      />

      <QuizCard
        question="Mengapa q harus lebih besar dari Σwᵢ pada Merkle–Hellman?"
        options={[
          "Agar kunci publik selalu urut naik",
          "Agar C′ = C·r⁻¹ mod q sama dengan jumlah tepat elemen W tanpa terpotong modulo",
          "Agar ciphertext lebih kecil dari q",
        ]}
        correctIndex={1}
        explanation="Karena Σmᵢ·wᵢ ≤ Σwᵢ < q, nilai modulo q tidak membungkus hasil penjumlahan sehingga greedy pada W memulihkan bit dengan tepat."
      />
    </div>
  );
}
