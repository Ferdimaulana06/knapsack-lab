# ADR 0002 — Astro + TypeScript + React islands + MDX

**Status:** diterima

**Konteks.** Situs ±60% teks dan ±40% interaktif. Harus gratis, statis, ringan di HP, mudah dirawat oleh AI agent.

**Keputusan.** Astro (output statis), TypeScript `strict`, React hanya untuk simulator (island, `client:visible`), konten MDX, KaTeX dirender saat build, npm.

**Alasan.** Prosa di MDX lebih nyaman daripada di JSX; halaman teks hampir tanpa JS (cepat di HP dan Wi-Fi buruk); hanya simulator yang membawa React. TypeScript wajib karena aritmetika `BigInt` penuh jebakan tipe.

**Konsekuensi.** Status berbagi antar island terbatas; simulator dirancang mandiri per halaman. Astro CSP bawaan masih experimental → lihat ADR 0003.

**Fallback.** Vite + React + TypeScript bila Astro menyulitkan; `core/` dan `workers/` tidak berubah karena tidak bergantung pada framework.

**Alternatif ditolak.** Next.js (berlebihan; export statis ke Pages ribet). Starlight/Docusaurus (tampilan "dokumentasi" menyulitkan identitas visual). HTML biasa (tidak tahan untuk banyak simulator).
