# ADR 0006 — Retrospektif Irisan Vertikal (Phase 5: Bab 04 + `SuperincreasingSolver`)

**Status:** diterima

**Konteks.** Sebelum memperbanyak bab dan simulator di Phase 6–8, Bab 04 (`04-superincreasing.mdx`), `SuperincreasingSolver`, `QuizSection`, dan penyimpanan progres `localStorage` diuji dari ujung ke ujung di 4 viewport.

## 1. Apa yang sulit / temuan nyata

1. **Inline `<style>` otomatis dari `client:visible` (`astro-island`) melanggar `style-src 'self'`.**
   - Astro menyuntikkan `<style>astro-island,astro-slot,astro-static-slot{display:contents}</style>` pada halaman yang memakai island `client:visible`. Tanpa hash pada `style-src`, CSP memblokirnya.
   - **Solusi:** `web/scripts/csp-hashes.mjs` diperluas untuk menghitung SHA-256 seluruh tag `<style>` inline di `dist/**/*.html` dan menyuntikkan `'sha256-...'` ke `style-src 'self'` di `dist/_headers` (tetap nol `'unsafe-inline'` pada `style-src` dan `script-src`).

2. **Rumus display KaTeX dan `scrollable-region-focusable` di layar 360 px.**
   - Rumus display yang panjang menyebabkan `scrollWidth > innerWidth` di 360 px. Menambahkan `overflow-x: auto` pada `.katex-display` memicu aturan axe `scrollable-region-focusable` (WCAG 2.1.1) karena elemen `<span>` tidak bisa difokuskan keyboard.
   - **Solusi:** Jaga rumus display `$$ ... $$` tetap ringkas dengan memindahkan frasa keterangan ke prosa di luar blok rumus agar muat di 328 px tanpa scroll.

3. **Hidrasi malas `client:visible` pada uji E2E.**
   - Mengklik tombol di dalam island sebelum `client:visible` terhidrasi menyebabkan klik hilang. Uji E2E untuk island `client:visible` wajib melakukan `scrollIntoViewIfNeeded()` dan menunggu perubahan state pertama sebelum melanjutkan interaksi.

## 2. Perubahan arsitektur / dokumen

- `web/scripts/csp-hashes.mjs` dan `docs/adr/0003-hosting-and-security-headers.md` diperbarui untuk mencakup hash `<style>` inline milik `astro-island`.
- `web/src/styles/global.css` menambahkan `.katex-display { max-width: 100%; overflow-x: auto; overflow-y: hidden; }`.
- Pola helper murni `web/src/lab/*-model.ts` (parsing ketat + mode eksplor) dipisahkan dari komponen React agar bisa diuji unit dengan Vitest tanpa DOM.

## 3. Pedoman untuk Phase 6–8

- Setiap simulator baru di `web/src/lab/` memisahkan logika parsing/validasi ke berkas `*-model.ts` dan diuji di Vitest.
- Setiap rumus display `$$ ... $$` di MDX dicek pada lebar 360 px agar tidak meluber.
- Setiap uji E2E yang berinteraksi dengan island `client:visible` melakukan scroll ke island dan memverifikasi state hidrasi terlebih dahulu.
