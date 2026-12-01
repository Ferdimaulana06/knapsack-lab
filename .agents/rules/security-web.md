---
trigger: model_decision
description: Gunakan saat mengubah header/CSP, input pengguna, dependency, workflow CI, Web Worker, localStorage, pembangkit acak, atau saat menampilkan kode pihak ketiga.
---

# Aturan keamanan web (ringkas; rincian di docs/security.md)

- Situs statis tanpa backend. Tidak ada data pengguna yang dikirim ke mana pun. Tidak ada request pihak ketiga.
- CSP ketat sebagai HTTP header via `web/public/_headers`. `script-src` tanpa `'unsafe-inline'`; inline script Astro diizinkan lewat hash. Satu-satunya pengecualian yang boleh: `style-src-attr 'unsafe-inline'` (dibutuhkan KaTeX). Catat setiap pelonggaran di ADR.
- Geometri visual (balok, penggaris) memakai atribut SVG, bukan atribut `style`.
- Dilarang: `set:html`, `dangerouslySetInnerHTML`, `innerHTML`, `eval`, `new Function`, `Math.random` di `web/src`. `npm run check:banned` harus lulus.
- Semua input diparse ketat dengan batas ukuran (lihat tabel batas di docs/security.md). Tolak, jangan "perbaiki diam-diam".
- Perhitungan berat jalan di Web Worker dengan anggaran langkah, progres, dan tombol batal.
- localStorage: awalan kunci `kcl:v1:`, validasi saat dibaca, bungkus try/catch, tanpa data pribadi.
- Dependency: hanya yang disetujui; `npm ci`; `npm audit --audit-level=high` harus bersih.
- Kode pihak ketiga hanya sebagai teks statis, dengan atribusi dan lisensi terverifikasi. Tidak pernah dieksekusi.
- Setiap halaman yang berisi enkripsi/dekripsi menampilkan peringatan "hanya untuk belajar, jangan masukkan data rahasia".
