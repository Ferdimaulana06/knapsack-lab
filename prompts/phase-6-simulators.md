# Phase 6 — Simulator: Knapsack, Subset Sum, Merkle–Hellman

Kamu bekerja di repo "Knapsack Lab". Baca `AGENTS.md`, `docs/content-outline.md`, `docs/conventions.md`, `.agents/rules/crypto-correctness.md`, `docs/adr/0006-*`, `docs/security.md` §3. Kerjakan **hanya** phase ini. Prasyarat: Phase 5 ter-merge dan retrospektifnya diterapkan.

## Tujuan

Simulator edukatif yang menunjukkan **proses**, dengan pola yang sama seperti `SuperincreasingSolver`.

## Pola wajib untuk semua simulator

Trace-first (UI hanya memutar `Trace`); prediksi-dulu pada langkah kunci; Mode **Terpandu** (parameter contoh tetap, narasi) dan **Eksplor** (parameter bebas; parameter salah → tampilkan galat dan alasannya sebagai pelajaran); batas ukuran dari `docs/security.md` §3; banner "Hanya untuk belajar" pada yang melibatkan enkripsi; layout mobile sesuai `docs/mobile-ux.md` M7–M10.

## Tugas

1. `Knapsack01Lab`: bandingkan brute force, DP (tabel dengan sel yang disorot), dan greedy-rasio berlabel **heuristik**. Preset contoh tandingan di mana greedy-rasio tidak optimal (cari dan buktikan dengan brute force; tambahkan sebagai kasus tes). Tambahkan saklar varian bounded/unbounded memakai `knapsack-variants`. Tampilkan semua solusi layak, bukan hanya optimum.
2. `SubsetSumLab`: brute force, DP, MITM; daftar semua solusi; `CostMeter` dengan hitungan nyata dan slider n (dibatasi).
3. `MerkleHellmanStepper` (inti proyek):
   - Keygen: manual atau acak (CSPRNG) untuk n, deret privat, q, r; validasi kondisi satu per satu dengan indikator terlihat.
   - Enkripsi: bit demi bit; `BlockRuler` menunjukkan balok kunci publik yang diambil/dilewati; jumlah C bertambah.
   - Dekripsi: (1) tampilkan r⁻¹, (2) C′ = C·r⁻¹ mod q dengan **mode lipat-modulo** pada penggaris, (3) greedy pada deret privat. Pesan "mengapa q > Σw?" lewat demo: atur q terlalu kecil dan lihat dekripsi salah.
   - Panel perbandingan: jalur pemilik kunci (n langkah) vs penyerang tanpa kunci (2ⁿ), memakai hitungan nyata.
4. `TextBlocksLab`: teks → bit → blok → ciphertext per blok sesuai `docs/conventions.md` §3; perlihatkan padding dan bahwa blok identik menghasilkan ciphertext identik (deterministik).
5. Sematkan versi ringkas tiap simulator pada bab terkait (01, 03, 06) dengan konten minimal (teks lengkap menyusul di Phase 8) dan daftarkan di `/lab`.
6. Tes: unit untuk logika baru; e2e empat viewport untuk alur utama tiap simulator, Mode Eksplor dengan parameter salah, dan batas ukuran (ditolak dengan pesan, bukan dipotong diam-diam); axe; nol pelanggaran CSP.

## Batasan

Tanpa Worker (komputasi di sini ringan dan terbatas). Tanpa Attack Lab. Tanpa dependency baru. Tidak mengubah `core`; temuan bug di `core` dilaporkan dan diperbaiki lewat tes + vector (dengan persetujuan).

## Kriteria selesai

- Keygen → enkripsi → dekripsi untuk contoh (W = {2,3,7,14,30}, q = 61, r = 17, pesan 10110 → 147 → 10110) tampil benar di web
- Semua simulator nyaman di 360 px; `npm run check` dan `npm run check:e2e` hijau

## Laporan akhir

Daftar simulator + tautan rute; contoh tandingan greedy-rasio yang ditemukan; keputusan UX yang ingin kamu tinjau.
