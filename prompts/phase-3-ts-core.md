# Phase 3 — Core TypeScript (BigInt) + paritas dengan Python

Kamu bekerja di repo "Knapsack Lab". Baca `AGENTS.md`, `docs/conventions.md`, `docs/architecture.md` (§5–§9), `docs/adr/0004`, `.agents/rules/crypto-correctness.md`, `docs/security.md` §3 dan §5. Kerjakan **hanya** phase ini. Prasyarat: Phase 2 ter-merge.

## Tujuan

Implementasi TypeScript murni di `web/src/core/` yang **identik perilakunya** dengan paket Python, dibuktikan oleh test vector yang sama.

## Tugas

1. Modul di `web/src/core/` (tanpa DOM, React, atau I/O): `errors` (`KnapsackError` dengan kode bersama), `random` (CSPRNG `crypto.getRandomValues` + rejection sampling, `randomBelow(n: bigint)`), `modmath`, `superincreasing`, `merkle-hellman`, `textcodec`, `knapsack01`, `knapsack-variants`, `subset-sum`, `attacks` (brute force, MITM, `findEquivalentKeys` dengan callback progres dan anggaran langkah, `density`), `trace` (tipe `Step`/`Trace`).
2. Setiap algoritma mengembalikan `Trace<R>` dengan `stats.operations` berupa **hitungan operasi nyata**. Definisikan satuan operasi per algoritma (mis. greedy = jumlah perbandingan; brute force = jumlah subset yang diperiksa) dan tuliskan di ADR 0005 beserta bentuk final `Trace`.
3. Terapkan batas ukuran dari `docs/security.md` §3 sebagai konstanta tunggal (`limits.ts`); melebihi batas → `INPUT_TOO_LARGE`.
4. Tes Vitest:
   - Paritas: baca `shared/test-vectors/*.json`, ubah string menjadi `bigint`, bandingkan hasil dan kode galat 100%.
   - Properti (opsional `fast-check`): round-trip untuk kunci valid acak; kunci setara mendekripsi benar; DP = brute force pada kasus kecil dengan seed tetap.
   - Uji bahwa `random` tidak bias dan hanya memakai CSPRNG (mock `crypto`).
5. Aturan impor ESLint: `core` tidak boleh mengimpor dari luar `core`.
6. Jalankan `python -m knapsack_lab.vectors --check` di CI sebelum Vitest agar vector tak basi.

## Batasan

Tidak ada UI. Tidak ada `Number` untuk nilai kunci/ciphertext/jumlah. Tidak ada `Math.random`. Tidak mengubah test vector; jika paritas gagal, perbaiki TS atau tanyakan.

## Kriteria selesai

- Paritas 100% pada semua vector (termasuk 1623 kunci setara, ciphertext 147 dan 106, dan semua kasus galat)
- Tiap fungsi publik punya tes; `npm run check` hijau
- ADR 0005 menjelaskan bentuk `Trace` final dan satuan operasi
- `docs/STATUS.md` diperbarui

## Verifikasi

Dari root: `npm run check`. Dari `web/`: `npx vitest run --coverage` (laporkan cakupan `core/`).

## Laporan akhir

Tabel modul → fungsi → jumlah tes; perbedaan perilaku Python vs TS yang ditemukan (idealnya nol) dan bagaimana diselesaikan; pertukaran performa `bigint` yang terukur.
