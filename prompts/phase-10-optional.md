# Phase 10 — Opsional: LLL/lattice dan playground Pyodide

Kerjakan hanya bila pemilik proyek memintanya, dan **satu per satu** (10a atau 10b). Keduanya mengubah profil keamanan/performa, jadi wajib diawali ADR dan persetujuan pemilik proyek **sebelum** menulis kode.

## 10a — Serangan lattice (LLL) untuk Subset Sum berkepadatan rendah

Baca `AGENTS.md`, `docs/references.md` (`lo1985`), `docs/architecture.md`, `docs/security.md` §3.

1. Tulis ADR 0007: pendekatan (aritmetika rasional eksak dengan `BigInt`, atau hasil prakomputasi yang diberi label "dihitung offline"), batas dimensi, risiko galat floating-point, dan dampak performa.
2. **Python dulu**: implementasi referensi (stdlib, pecahan eksak) + test vector + tes (termasuk kasus yang gagal ditemukan karena kepadatan tinggi).
3. Port ke TypeScript di `core/` lewat paritas vector; jalankan di Worker dengan batas dimensi (mulai kecil, ukur, lalu tetapkan).
4. Tambahkan ke Attack Lab dan CTF Sandbox sebagai metode untuk n yang lebih besar, dengan penjelasan jujur kapan berhasil/gagal (kepadatan).
5. Kriteria: paritas 100%, UI responsif, tanpa dependency baru (jika ingin pustaka LLL, ajukan dulu dengan lisensi dan ukuran).

## 10b — Playground Pyodide ("Jalankan kode Python asli")

1. Tulis ADR 0008 yang membahas: ukuran unduhan, waktu muat di HP, hosting mandiri semua berkas (tanpa CDN), dan dampak CSP (WebAssembly biasanya membutuhkan `'wasm-unsafe-eval'` pada `script-src`; ini pelonggaran yang harus **disetujui eksplisit** dan dibatasi hanya pada rute playground bila memungkinkan).
2. Muat malas hanya di `/kode/playground`; tombol "Muat Python (± beberapa MB)" dengan persetujuan pengguna sebelum mengunduh.
3. Jalankan hanya paket `knapsack_lab` milik repo ini, bukan kode pihak ketiga dan bukan input kode bebas dari pengguna (hanya fungsi yang dipilih dari daftar tetap dengan parameter terstruktur).
4. Tes e2e, axe, dan verifikasi bahwa halaman lain tidak terpengaruh CSP yang dilonggarkan.
5. Jika pelonggaran CSP tidak dapat dibatasi atau tidak disetujui, **jangan lanjut**; dokumentasikan alasannya di ADR.
