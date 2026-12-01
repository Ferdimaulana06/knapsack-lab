# ADR 0005 — Bentuk Final `Trace<R>` dan Satuan Operasi

**Status:** diterima

**Konteks.** Seluruh algoritma di `web/src/core/` harus memisahkan logika dari UI (trace-first) dan melaporkan biaya komputasi nyata (`stats.operations`) untuk perbandingan kinerja (mis. greedy vs brute force) tanpa bergantung pada waktu dinding yang fluktuatif.

**Keputusan.**

1. **Bentuk `Step` dan `Trace<R>` (`web/src/core/trace.ts`):**

```ts
export type TracePhase = "keygen" | "encrypt" | "decrypt" | "attack" | "solve";

export interface Step {
  id: string;
  phase: TracePhase;
  state: Readonly<Record<string, unknown>>;
  highlight?: { indices?: number[]; label?: string };
  math?: { templateKey: string; values: Record<string, bigint | string> };
  noteKey?: string;
}

export interface Trace<R> {
  steps: Step[];
  result: R;
  stats: { operations: bigint };
}
```

2. **Satuan `stats.operations` per algoritma:**

| Modul / Fungsi | Satuan `operations` |
|---|---|
| `modmath.modInverseTrace` | Jumlah iterasi pembagian Extended Euclid |
| `superincreasing.solve` | Jumlah perbandingan elemen (dari indeks `n-1` turun ke `0`) |
| `merkle-hellman.makePublicKey` | Jumlah perkalian modular `n` |
| `merkle-hellman.generateKeys` | `n` perkalian modular + jumlah percobaan `r` koprima |
| `merkle-hellman.encryptBlock` | Jumlah bit pesan yang diperiksa (`n`) |
| `merkle-hellman.decryptBlock` | `1` transformasi modular (`C · r⁻¹ mod q`) + operasi `superincreasing.solve` |
| `knapsack01.bruteForce` | Jumlah subset yang dievaluasi (`2ⁿ`) |
| `knapsack01.dp` | Jumlah sel tabel DP yang diisi (`n × (capacity + 1)`) |
| `knapsack01.greedyByRatio` | `n` (persiapan urutan) + `n` evaluasi barang |
| `knapsack-variants.boundedDp` | Jumlah transisi `(i, cap, k)` yang dievaluasi |
| `knapsack-variants.unboundedDp` | Jumlah transisi `(cap, i)` yang dievaluasi (`capacity × n`) |
| `subset-sum.bruteForce` | Jumlah subset yang dievaluasi (`2ⁿ`) |
| `subset-sum.dp` | Jumlah sel tabel DP (`n × (target + 1)`) |
| `subset-sum.meetInTheMiddle` | Jumlah subset sisi kiri + sisi kanan (`2^⌊n/2⌋ + 2^⌈n/2⌉`) |
| `attacks.findEquivalentKeys` | Jumlah pasangan kandidat `(q′, r′)` yang diperiksa |

**Konsekuensi.** UI hanya merender `steps` dan `stats.operations` tanpa menghitung ulang algoritma. `stats.operations` bertipe `bigint` agar konsisten untuk kasus eksponensial.
