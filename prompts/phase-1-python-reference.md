# Phase 1 — Paket referensi Python + test vector

Kamu bekerja di repo "Knapsack Lab". Baca `AGENTS.md`, `docs/conventions.md`, `docs/architecture.md` (§4, §7), `.agents/rules/crypto-correctness.md`, `docs/source/materi-kelompok.txt`. Kerjakan **hanya** phase ini. Prasyarat: Phase 0 selesai.

## Tujuan

Ubah tiga skrip lama menjadi paket Python yang dapat diimpor dan diuji, serta menghasilkan test vector yang menjadi kontrak untuk TypeScript.

## Sumber lama

Clone https://github.com/Ferdimaulana06/knapsack-cryptography-lab ke `/tmp-legacy/` (sudah di `.gitignore`; jangan dikomit). Baca `knapsack_01.py`, `subset_sum.py`, `merkle_hellman.py`, `README.md`. Jangan mengubah repo lama.

## Tugas

1. `python/pyproject.toml`: Python ≥ 3.11, paket `knapsack_lab`, dev: `pytest`, `ruff`, `pip-audit` (`hypothesis` opsional). Konfigurasi ruff dan pytest.
2. Modul di `python/knapsack_lab/` (fungsi murni, tanpa `print`/`input`; galat berupa `KnapsackError(code, message)` dengan kode dari `crypto-correctness.md`):
   - `modmath`: `gcd`, `egcd`, `mod_inverse` (Extended Euclid; uji terhadap `pow(r, -1, q)`).
   - `superincreasing`: `is_superincreasing` (ketat), `generate(n, bits)` memakai `secrets`, `solve(seq, target)` → bit + trace greedy (indeks, elemen, sisa sebelum, diambil?, sisa sesudah).
   - `merkle_hellman`: `validate_key`, `make_public_key`, `generate_keys(n, bits)`, `encrypt_block`, `decrypt_block` → `(bits, r_inv, product, transformed, steps)`.
   - `textcodec`: `text_to_bits`, `bits_to_text`, `split_blocks` (padding nol), `encrypt_text`, `decrypt_text` (simpan jumlah byte asli).
   - `knapsack01`: `brute_force`, `dp`, `greedy_by_ratio` (beri label heuristik). Kembalikan semua solusi optimal dan hitungan operasi.
   - `knapsack_variants`: `bounded_dp`, `unbounded_dp`.
   - `subset_sum`: `brute_force` (semua solusi), `dp`, `meet_in_the_middle`.
   - `attacks`: `brute_force_decrypt(public_key, c)` (n ≤ 24), `mitm_decrypt`, `find_equivalent_keys(public_key, q_max)` dan `density(public_key)`. Definisi **eksak** kunci setara: untuk q′ ∈ (max(B), q_max), r′ ∈ [1, q′) dengan gcd(r′, q′) = 1, hitung w′ᵢ = r′⁻¹·bᵢ mod q′; terima jika `sorted(w′)` superincreasing dan Σw′ < q′.
   - `vectors`: `python -m knapsack_lab.vectors --write` menulis `shared/test-vectors/*.json`; `--check` meregenerasi dan gagal bila ada beda.
3. `python/scripts/`: tiga skrip demo (`knapsack_01.py`, `subset_sum.py`, `merkle_hellman.py`) yang memanggil paket dan mempertahankan format keluaran lama. Beri label "DEMO" bila mencetak kunci privat.
4. Test vector (satu berkas per modul; bilangan sebagai string desimal). Kasus wajib (semua sudah diperiksa benar):
   - knapsack01: Apel(2,3)/Buku(3,5)/Bola(4,6), kapasitas 5 → {Apel, Buku}, bobot 5, nilai 8. Kargo: kapasitas 10, A(5,10) B(4,40) C(6,30) D(3,50) → {B, D}, bobot 7, nilai 90. Smart card: kapasitas 7, (3,4) (4,5) (5,6) → x = (1,1,0), nilai 9.
   - bounded: kapasitas 10, (w3, v5, b2), (w4, v6, b2) → x = (2,1), nilai 16. unbounded: kapasitas 10, (w3, v5), (w5, v7) → x = (3,0), nilai 15.
   - subset_sum: [2,3,5,7], target 10 → {3,7} dan {2,3,5}.
   - superincreasing: a = (2,7,11,21), x = (1,0,1,1) → S = 34 dan `solve(34)` → (1,0,1,1). W = [2,3,7,14,30], target 23 → bit 10110.
   - merkle_hellman: W = [2,3,7,14,30], q = 61, r = 17 → B = [34,51,58,55,22]; "10110" → C = 147 (r_inv 18, product 2646, transformed 23); "01010" → C = 106 (product 1908, transformed 17).
   - attacks: untuk B di atas, `find_equivalent_keys(B, 2000)` menghasilkan **1623** pasangan, termasuk (61, 17), dan setiap pasangan mendekripsi benar ke-32 pesan 5-bit. Angka ini berasal dari perhitungan awal: hitung ulang sendiri dengan definisi di atas; jika berbeda, selidiki definisinya dan laporkan, jangan menyesuaikan angka.
   - galat: [2,3,5] bukan superincreasing; q ≤ Σw; gcd(r, q) ≠ 1; pesan salah panjang; karakter bit tak valid; ciphertext tak valid (W = [2,3,7,14,30], q = 61, r = 17, C = 17 → C′ = 1 → `INVALID_CIPHERTEXT`).
5. Tes: known-answer dari vector, kasus tepi, galat, properti (round-trip semua 2ⁿ pesan untuk n kecil; kunci setara mendekripsi benar; DP = brute force pada banyak kasus acak kecil dengan seed tetap).
6. `python/README.md` singkat (instalasi venv, `pytest`, `ruff`, vectors). Perbarui README root dan `docs/STATUS.md`.

## Batasan

Stdlib saja untuk runtime. Paket tidak mencetak apa pun. Tidak menyentuh `web/`. Tidak mengubah repo lama.

## Kriteria selesai

- `pytest` hijau; `ruff check .` bersih; `python -m knapsack_lab.vectors --check` tanpa diff
- Tiga skrip demo berjalan dan hasilnya cocok dengan README lama (147, 106, dst.)
- Setiap fungsi publik punya tes; kasus galat memakai kode bersama
- `pip-audit` tanpa temuan tinggi

## Verifikasi

Dari `python/`: `python -m venv .venv`, aktifkan, `pip install -e ".[dev]"`, lalu `pytest`, `ruff check .`, `python -m knapsack_lab.vectors --check`.

## Laporan akhir

Tabel modul → fungsi → jumlah tes; angka kunci setara yang kamu hitung (cocok 1623?); temuan menarik atau bug pada kode lama.
