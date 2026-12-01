# Phase 4 — Design system dan primitif UI

Kamu bekerja di repo "Knapsack Lab". Baca `AGENTS.md`, `docs/design-system.md`, `docs/mobile-ux.md`, `.agents/rules/design-identity.md`, `.agents/rules/mobile-a11y.md`, `docs/security.md` §2 dan §4. Kerjakan **hanya** phase ini. Prasyarat: Phase 3 ter-merge.

## Tujuan

Bahasa visual "angka sebagai panjang balok" jadi komponen nyata yang terbukti nyaman di HP, aksesibel, dan lolos CSP, sebelum simulator apa pun dibuat.

## Tugas

1. Finalisasi `tokens.css` (uji kontras otomatis harus lulus; gelapkan warna yang gagal, jangan melonggarkan ambang).
2. Komponen di `web/src/components/` (props bertipe, tanpa gaya inline dari data pengguna):
   - `BlockRuler`: balok sebanding nilai; skala-menyesuaikan lewat `viewBox`; balok kecil berlabel di luar dengan lebar minimum; penanda target; mode **lipat-modulo** (penanda di tiap kelipatan q); peran warna `private | public | neutral`. **Geometri hanya lewat atribut SVG** (`x`, `width`), tidak ada atribut `style`.
   - `BitRow` (kotak ≥ 44 px, dapat dibalik di Mode Eksplor, label aksesibel), `NumberView` (angka tabular, wrap, tombol salin dengan cadangan bila Clipboard API tak tersedia), `StepPlayer` (generik atas `Trace`: Mundur/Putar-Jeda/Maju, kecepatan, ← → Spasi, narasi `aria-live="polite"`, kontrol di zona jempol pada layar sempit), `ParamPanel` (lipat), `Callout` (Perhatikan · Kesalahan umum · Coba sendiri), `PredictPrompt` (tebak dulu, lalu ungkap), `CostMeter` (jumlah operasi nyata dengan skala log opsional), `QuizCard` (satu soal pilihan ganda dengan penjelasan).
3. Halaman `/dev/styleguide` (hanya mode dev, tidak masuk build produksi) yang menampilkan semua komponen dengan **data nyata dari `core`**: deret {2,3,7,14,30}, kunci publik {34,51,58,55,22}, trace greedy untuk target 23, `CostMeter` untuk n = 5…24.
4. Tes Playwright (empat viewport): axe tanpa pelanggaran serius/kritis; tidak ada scroll horizontal; tidak ada atribut `style` pada keluaran `BlockRuler`; kontrol keyboard `StepPlayer` bekerja; target sentuh ≥ 44 px; perilaku dengan `prefers-reduced-motion`.
5. Simpan tangkapan layar styleguide di empat viewport ke `docs/design/` (untuk ditinjau manusia) dan tuliskan keputusan visual yang diambil di `docs/design-system.md` (bagian "Keputusan").

## Batasan

Tidak ada simulator, konten bab, atau logika algoritma baru. Tidak ada pustaka UI/ikon pihak ketiga. Tidak mengganti font atau palet tanpa persetujuan.

## Kriteria selesai

- Semua komponen tampil di styleguide, lolos tes, dan `npm run check` + `npm run check:e2e` hijau
- Pada 360 px: tidak ada scroll horizontal, kontrol stepper menjangkau jempol, angka panjang wrap
- Tangkapan layar tersedia di `docs/design/`

## **Berhenti di sini untuk tinjauan manusia**

Jangan memulai Phase 5. Laporkan dan tunggu persetujuan identitas visual.

## Laporan akhir

Daftar komponen + keputusan desain penting; masalah mobile yang ditemukan dan perbaikannya; hal yang kamu ragukan dari identitas visual.
