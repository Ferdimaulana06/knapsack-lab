# ADR 0004 — BigInt dan test vector lintas bahasa

**Status:** diterima

**Konteks.** Kunci Merkle–Hellman realistis berukuran ratusan bit; `Number` JavaScript hanya aman sampai 2^53. Python dan TypeScript harus selalu sepakat.

**Keputusan.**
1. TypeScript memakai `bigint` untuk semua nilai kunci, ciphertext, dan jumlah; Python memakai `int`.
2. JSON tidak mendukung BigInt → semua bilangan di test vector berupa string desimal. `postMessage` Worker mendukung BigInt (structured clone).
3. Python menghasilkan vector (`vectors --write`); CI menjalankan `vectors --check` agar vector tidak basi.
4. Vitest membaca vector yang sama. Vector tidak boleh diubah demi meloloskan tes.
5. Kode galat bersama didefinisikan di `.agents/rules/crypto-correctness.md` dan di vector.

**Konsekuensi.** Sedikit lebih lambat dari `Number`; diterima karena kebenaran lebih penting. Brute force dibatasi ukurannya dan dijalankan di Worker.
