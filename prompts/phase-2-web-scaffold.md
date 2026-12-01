# Phase 2 — Scaffold web, keamanan, dan CI

Kamu bekerja di repo "Knapsack Lab". Baca `AGENTS.md`, `docs/architecture.md`, `docs/security.md`, `docs/mobile-ux.md`, `docs/design-system.md`, `docs/adr/0002` dan `0003`. Kerjakan **hanya** phase ini. Prasyarat: Phase 1 ter-merge.

## Tujuan

Situs Astro kosong yang sudah **aman, mobile-ready, teruji, dan ter-CI**, sebelum ada fitur apa pun.

## Tugas

1. Pasang Astro (output statis) + `@astrojs/react` + `@astrojs/mdx` di `web/`, TypeScript `strict`, npm. Ambil versi stabil terbaru dari dokumentasi resmi; kunci lewat lockfile; catat versi di `docs/STATUS.md`.
2. `astro.config.mjs`: `site` dan `base` dari variabel lingkungan (`SITE_URL`, `BASE_PATH`) agar jalan di Cloudflare Pages dan GitHub Pages.
3. KaTeX: `remark-math` + `rehype-katex` (render saat build, keluaran HTML + MathML), CSS KaTeX self-hosted.
4. Font self-hosted: Newsreader, IBM Plex Sans, IBM Plex Mono (WOFF2, subset Latin, `font-display: swap`) dari sumber resmi ke `web/public/fonts/` beserta berkas lisensi OFL. Preload maksimal dua berkas.
5. `src/styles/tokens.css` persis dari `docs/design-system.md`; `global.css` (reset, tipografi, fokus terlihat, `prefers-reduced-motion`).
6. Layout dasar: skip-link, header (lima item: Belajar, Lab, Kode, Analisis, Quiz), footer dengan banner "Hanya untuk belajar…", `lang="id"`, meta, favicon SVG sederhana.
7. Halaman placeholder untuk semua rute di `docs/architecture.md` §12 (judul + "segera hadir"). `/dev/styleguide` hanya ada saat dev.
8. Keamanan:
   - `web/public/_headers` sesuai `docs/security.md` §2. CSP **tanpa** `'unsafe-inline'` untuk script: gunakan fitur CSP Astro jika memadai di versi terpasang; jika tidak, tulis `web/scripts/csp-hashes.mjs` yang menghitung sha256 semua inline script hasil build dan memasukkannya ke `dist/_headers`. Jangan memakai `<ClientRouter />`.
   - `web/scripts/check-banned.mjs` (pola di `docs/security.md` §4) dan skrip npm `check:banned`.
   - ESLint (typescript-eslint, jsx-a11y) + Prettier (+ plugin Astro); aturan impor sesuai `architecture.md` §5.
   - `.npmrc` dengan `ignore-scripts=true` hanya bila build tetap jalan; catat hasilnya.
   - `web/scripts/serve-dist.mjs`: server statis kecil **tanpa dependency** (modul bawaan Node) yang menerapkan `dist/_headers` agar e2e menguji CSP sungguhan. Aman dari path traversal, hanya melayani `dist/`.
9. Tes: Vitest (contoh sederhana); Playwright dengan empat proyek (360×640, 390×844, 768×1024, 1280×800) yang menjalankan `serve-dist`. Untuk **setiap rute**: status 200, nol pelanggaran CSP (dengarkan konsol dan `securitypolicyviolation`), nol pelanggaran axe serius/kritis, tanpa scroll horizontal, tidak ada request ke origin lain. Tambah `web/scripts/contrast-check.mjs`: gagal jika token teks/komponen di bawah 4.5:1 / 3:1 terhadap `--paper`.
10. Skrip npm di `web/`: `dev`, `build`, `preview`, `typecheck`, `lint`, `test`, `test:e2e`, `check:banned`, `check` (typecheck + lint + check:banned + test + contrast + build). Root `package.json`: `check` (Python pytest + ruff + `vectors --check`, lalu `web check`) dan `check:e2e`.
11. `.github/workflows/ci.yml` sesuai `architecture.md` §10 (`permissions: contents: read`, tanpa `pull_request_target`, tanpa secret) dan `.github/dependabot.yml` (npm di `/web`, pip di `/python`, github-actions di `/`; mingguan, dikelompokkan).
12. Dokumentasi: "Mulai cepat" di README, ADR 0003 diperbarui dengan keputusan CSP final dan alasannya, `docs/STATUS.md`.

## Batasan

Tidak ada simulator atau konten. Tidak ada dependency di luar daftar. Tidak ada `'unsafe-inline'` untuk script. Tidak ada request ke luar origin.

## Kriteria selesai

- `npm run check` dan `npm run check:e2e` hijau (dari root)
- `dist/_headers` berisi CSP dengan hash untuk semua inline script; konsol bersih di semua rute pada keempat viewport
- CI hijau di PR
- Tidak ada dependency di luar daftar; versi tercatat

## Verifikasi

Dari root: `npm run check`, `npm run check:e2e`. Dari `web/`: `npm run build && node scripts/serve-dist.mjs`, lalu `curl -sI http://localhost:<port>/` menampilkan semua header.

## Laporan akhir

Ringkas: pendekatan CSP yang dipilih (Astro bawaan atau skrip hash) dan alasannya; versi yang terpasang; pelonggaran apa pun dari baseline (harus nol selain `style-src-attr`).
