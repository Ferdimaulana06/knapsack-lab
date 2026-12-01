---
trigger: glob
globs: python/**,shared/**,web/src/core/**
---

# Aturan ketepatan algoritma (rincian di docs/conventions.md)

- Konvensi bit: indeks 0 = bit paling kiri = x₁ = w₁/b₁ (elemen terkecil). Deret privat selalu urut naik.
- Enkripsi: C = Σ mᵢ·bᵢ (tanpa modulo). Dekripsi: C′ = C·r⁻¹ mod q, lalu greedy dari elemen terbesar (indeks n−1 turun ke 0). Sisa akhir harus 0, jika tidak → galat `INVALID_CIPHERTEXT`.
- Syarat kunci: deret superincreasing ketat (setiap elemen > jumlah elemen sebelumnya), q > Σw, gcd(r, q) = 1, 0 < r < q.
- Invers modular lewat Extended Euclid, bukan pencarian satu per satu.
- Kode galat bersama (sama di Python dan TS): `NOT_SUPERINCREASING`, `Q_TOO_SMALL`, `R_NOT_COPRIME`, `R_OUT_OF_RANGE`, `INVALID_BITS`, `LENGTH_MISMATCH`, `INVALID_CIPHERTEXT`, `INPUT_TOO_LARGE`.
- Greedy hanya benar untuk deret superincreasing. Jangan menyebut greedy-rasio "optimal" untuk 0/1 Knapsack umum.
- Test vector adalah kontrak. Jangan diubah agar tes lulus.
- Python: `int`. TypeScript: `bigint`. Tidak ada `Number` untuk nilai besar. JSON: string desimal.
- Acak kunci: CSPRNG + rejection sampling (hindari modulo bias).
- Brute force dan meet-in-the-middle harus punya batas ukuran dan anggaran langkah.
