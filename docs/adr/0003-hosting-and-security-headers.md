# ADR 0003 — Hosting dan header keamanan

**Status:** diterima (rincian hash CSP diselesaikan di Phase 2)

**Konteks.** Ingin CSP ketat dan header lain sebagai HTTP header. GitHub Pages tidak mendukung header kustom. Fitur CSP Astro (`experimental.csp`) masih experimental, tidak mendukung inline script secara default, dan tidak mendukung `<ClientRouter />`.

**Keputusan.**
1. Host utama: **Cloudflare Pages** (gratis; `public/_headers` dipakai sebagai header). Netlify memakai format `_headers` yang sama bila perlu pindah.
2. CSP: `script-src 'self'` + hash inline script hasil build; tanpa `'unsafe-inline'` untuk script. Pengecualian tunggal: `style-src-attr 'unsafe-inline'` (KaTeX).
3. Hash dihasilkan oleh fitur CSP Astro bila memadai di versi terpasang; jika tidak, oleh `scripts/csp-hashes.mjs` pasca-build.
4. Tidak memakai `<ClientRouter />`.
5. Cadangan: GitHub Pages dengan tag `<meta http-equiv="Content-Security-Policy">` (tanpa `frame-ancestors`), dicatat sebagai keterbatasan.

**Konsekuensi.** `site`/`base` di konfigurasi dibaca dari variabel lingkungan agar kedua target jalan. Setiap perubahan CSP wajib dicatat di sini.

**Verifikasi.** `curl -sI`, konsol bersih pada semua halaman, uji e2e yang gagal bila ada pelanggaran CSP.
