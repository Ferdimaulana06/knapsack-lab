# Phase 5 — Irisan vertikal: bab 04 (Superincreasing) + simulatornya

Kamu bekerja di repo "Knapsack Lab". Baca `AGENTS.md`, `docs/content-outline.md`, `docs/conventions.md`, `.agents/rules/content-writing.md`, `docs/mobile-ux.md`, `docs/security.md` §6. Kerjakan **hanya** phase ini. Prasyarat: Phase 4 disetujui dan ter-merge.

## Tujuan

Satu bab lengkap dari ujung ke ujung (konten → simulator → quiz → tes → mobile) untuk **menguji arsitektur sebelum diperbanyak**.

## Tugas

1. `web/src/content/belajar/04-superincreasing.mdx` mengikuti pola bab di `docs/content-outline.md`: pertanyaan pemantik, intuisi balok, contoh {2,3,7,14,30} target 23, rumus dengan nilai nyata, kesalahan umum (mis. mengira greedy berlaku untuk deret apa saja), cek pemahaman. Klaim bersumber `[ref:…]` atau `TODO-VERIFY`.
2. `web/src/lab/SuperincreasingSolver.tsx` (island `client:visible`) memakai `core` dan komponen Phase 4:
   - Parameter: deret (dapat diedit), target; validasi dengan kode galat bersama.
   - **Prediksi dulu**: pengguna menebak bit sebelum langkah greedy diungkap.
   - Putar langkah demi langkah dengan `BlockRuler` + narasi.
   - **Mode Eksplor**: izinkan deret yang bukan superincreasing dan perlihatkan greedy gagal (bukan memblokir input).
   - `CostMeter`: hitungan operasi nyata greedy (n) vs brute force (2ⁿ) untuk n yang dipilih.
3. Quiz kecil (3–4 soal dengan penjelasan) dari `content/quiz/04.json` (skema divalidasi), dan penyimpanan progres di `localStorage` (`kcl:v1:`, validasi saat dibaca, try/catch).
4. Halaman `/belajar/04-superincreasing` dan indeks `/belajar` dengan hanya bab ini aktif.
5. Tes: unit untuk logika UI non-trivial; e2e pada empat viewport: alur prediksi → putar → hasil, Mode Eksplor, quiz, progres tersimpan dan tahan saat `localStorage` ditolak; axe; nol pelanggaran CSP.
6. **Retrospektif.** Tulis `docs/adr/0006-vertical-slice-findings.md`: apa yang sulit, apa yang diubah di arsitektur/dokumen, apa yang harus diperbarui di `AGENTS.md` atau `docs/` sebelum diperbanyak. Terapkan pembaruan yang jelas aman; usulkan sisanya.

## Batasan

Hanya satu bab dan satu simulator. Tidak ada Worker. Tidak ada dependency baru.

## Kriteria selesai

- Bab bisa diselesaikan dari awal sampai akhir di 360 px tanpa bantuan
- `npm run check` dan `npm run check:e2e` hijau; Lighthouse mobile (lokal) untuk halaman ini: Performance ≥ 90, Accessibility ≥ 95 (laporkan angkanya; jika perlu alat tambahan, minta persetujuan)
- ADR 0006 ada dan konkret

## **Berhenti di sini untuk tinjauan manusia**

Jangan memulai Phase 6.

## Laporan akhir

Tangkapan layar tiap langkah utama; angka performa; tiga pelajaran terbesar dari irisan ini.
