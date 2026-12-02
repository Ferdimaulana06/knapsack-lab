# ADR 0007 — Serangan Lattice (LLL) untuk Subset Sum

**Status:** diterima (disetujui pemilik proyek sebelum implementasi Phase 10a)

**Konteks.** Brute force ($O(2^n)$) dan meet-in-the-middle ($O(2^{n/2})$) gagal menskalakan untuk $n > 36$ pada CTF atau kunci Merkle–Hellman yang tidak aman. Untuk masalah Subset Sum berkepadatan rendah ($d < 0.9408$, `[ref:lo1985]`), reduksi basis lattice LLL (*Lenstra–Lenstra–Lovász*) dapat menemukan vektor pendek yang berkorespondensi dengan bit pesan tanpa enumerasi eksponensial.

**Keputusan.**
1. **Aritmetika rasional eksak**:
   - Python: `fractions.Fraction` (stdlib) + `int` tak terbatas.
   - TypeScript `core/`: tipe rasional eksak `{ num: bigint; den: bigint }` yang selalu dinormalisasi dengan `gcd` (tanpa `Number` / floating-point IEEE-754).
   - Alasan: menghindari galat pembulatan Gram–Schmidt (*orthogonalization drift*) dan menjamin paritas 100% deterministik antara Python dan TypeScript tanpa dependency pihak ketiga.
2. **Basis Lagarias–Odlyzko (`lo1985`)**:
   - Untuk bobot publik $B = (b_0, \dots, b_{n-1})$ dan target $S$, dibentuk matriks $(n+1) \times (n+1)$ dengan faktor skala $M = \lceil \sqrt{n} \rceil$ (atau $M = n$): baris $i < n$ berisi $(0, \dots, 1, \dots, 0, -M \cdot b_i)$ dan baris ke-$n$ berisi $(0, \dots, 0, M \cdot S)$ (atau varian standar $(1, \dots, b_i)$ dan $(0, \dots, -S)$ sehingga kombinasi $\sum x_i v_i - v_n$ menghasilkan $(x_0, \dots, x_{n-1}, 0)$).
   - Parameter Lovász standar $\delta = 3/4$.
   - Ekstraksi kandidat: setiap baris pada basis tereduksi diperiksa apakah $n$ komponen pertamanya bernilai seragam $\{0, 1\}$ (atau $\{0, -1\}$ yang dinegasikan) dengan komponen ke-$(n+1)$ bernilai $0$, lalu diverifikasi ulang $\sum x_i b_i = S$.
3. **Batas dimensi & anggaran eksekusi**:
   - LLL tetap berisiko melambat pada bilangan besar atau dimensi tinggi dengan aritmetika `BigInt` rasional eksak.
   - Batas awal di UI/Worker: `n ≤ 32` (default) dan anggaran iterasi Lovász (mis. `maxSteps = 50_000`) dengan dukungan tombol **Batal** dan progres berkala di `attack.worker.ts`.
4. **Kejujuran edukasi**:
   - UI menampilkan kepadatan $d$ dan menjelaskan secara eksplisit bahwa LLL adalah heuristik berbasis kepadatan rendah: bisa **berhasil** pada $n$ lebih besar ketika $d < 0.9408$, tetapi dapat **gagal** ketika kepadatan tinggi ($d \ge 0.9408$) meskipun solusi ada.

**Konsekuensi.**
- Tidak ada dependency baru; ukuran bundle hampir tidak bertambah.
- Profil CSP tidak berubah (tetap `worker-src 'self'`, tanpa `unsafe-eval` / `wasm-unsafe-eval`).
- Tidak ada klaim hasil prakomputasi offline; semua perhitungan dilakukan nyata di sisi klien.
