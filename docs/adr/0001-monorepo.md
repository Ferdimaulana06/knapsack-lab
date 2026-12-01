# ADR 0001 — Monorepo untuk Python dan web

**Status:** diterima

**Konteks.** Ada implementasi Python (repo lama `knapsack-cryptography-lab`) dan website baru. Algoritma yang sama akan ada di dua bahasa.

**Keputusan.** Satu repo baru dengan `python/` (referensi), `web/` (situs), `shared/test-vectors/` (kontrak), `docs/`. Repo lama tidak diubah dan dipertahankan sebagai arsip hasil tugas awal.

**Alasan.** Satu sumber kebenaran lewat test vector; satu perubahan lintas bahasa dalam satu PR; satu konteks untuk AI agent; satu pipeline CI dan deploy. Dua repo akan membuat Python dan TypeScript diam-diam berbeda.

**Konsekuensi.** CI harus menjalankan dua toolchain. Mitigasi: job terpisah dan pemeriksaan `vectors --check`.

**Alternatif ditolak.** Dua repo (drift, dua konteks). Hanya web dengan Pyodide (unduhan besar, rapuh di Wi-Fi kelas, kode lama belum modular).
