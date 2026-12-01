# Konvensi

Dokumen ini mencegah ketidaksinkronan antara Python, TypeScript, dan konten. Jika bertentangan dengan kode, dokumen ini yang benar; ubah kode atau tanyakan.

## 1. Notasi (identik di kode dan konten)

| Simbol | Arti | Nama di kode |
|---|---|---|
| n | panjang blok (jumlah elemen kunci) | `n` |
| W = (w₁ … wₙ) | kunci privat, deret superincreasing, urut naik | `private_key` / `privateKey` |
| q | modulus, harus > Σwᵢ | `q` |
| r | pengali, gcd(r, q) = 1, 0 < r < q | `r` |
| r⁻¹ | invers modular r terhadap q | `r_inv` / `rInv` |
| B = (b₁ … bₙ) | kunci publik, bᵢ = r·wᵢ mod q | `public_key` / `publicKey` |
| m = m₁…mₙ | blok pesan biner | `message` / `bits` |
| C | ciphertext, C = Σ mᵢ·bᵢ (tanpa modulo) | `ciphertext` |
| C′ | C·r⁻¹ mod q | `transformed` |
| S | target Subset Sum | `target` |

Knapsack optimasi: n objek, nilai vᵢ, bobot wᵢ, kapasitas W, variabel keputusan xᵢ. Untuk menghindari bentrok dengan W kunci privat, di kode kapasitas bernama `capacity` dan bobot barang `weights`; di konten, gunakan "kapasitas W" hanya di bab knapsack optimasi dan "deret privat W" di bab kriptografi, dengan catatan eksplisit saat pertama kali muncul.

## 2. Urutan bit

Indeks 0 = bit paling kiri = m₁ ↔ b₁ ↔ w₁ (elemen terkecil). Contoh: pesan `10110` dengan B = (34, 51, 58, 55, 22) memilih b₁, b₃, b₄ → C = 34 + 58 + 55 = 147. Dekripsi memeriksa dari wₙ turun ke w₁.

## 3. Teks → bit → blok

1. Teks dikodekan UTF-8 menjadi byte.
2. Tiap byte menjadi 8 bit, MSB dulu; semua bit digabung berurutan.
3. Bit dipotong menjadi blok n bit; blok terakhir diisi bit `0` di belakang (padding).
4. Jumlah byte asli ditampilkan dan disimpan terpisah agar padding bisa dibuang secara eksplisit.
5. Tiap blok dienkripsi sendiri-sendiri. Menampilkan fakta bahwa blok yang sama menghasilkan ciphertext yang sama (deterministik) adalah bagian dari analisis kelemahan.

## 4. Format angka

Nilai disimpan sebagai `bigint`/`int`; ditampilkan lewat komponen `NumberView` (angka tabular, pengelompokan visual dengan CSS, bukan spasi dalam data, tombol salin). Berkas JSON memakai string desimal tanpa spasi.

## 5. Kode galat

`NOT_SUPERINCREASING`, `Q_TOO_SMALL`, `R_NOT_COPRIME`, `R_OUT_OF_RANGE`, `INVALID_BITS`, `LENGTH_MISMATCH`, `INVALID_CIPHERTEXT`, `INPUT_TOO_LARGE`. UI memetakan kode ke penjelasan Indonesia di `content/strings`. Mode "Eksplor" memperbolehkan parameter yang salah dan menampilkan galatnya sebagai pelajaran.

## 6. Penamaan dan gaya

Python: `snake_case`, type hints, docstring pendek. TypeScript: `camelCase`, tipe `PascalCase`, berkas komponen `PascalCase.tsx`, berkas lain `kebab-case.ts`. Berkas ≤ ~300 baris; pecah bila lebih. Tidak ada singkatan tak lazim. Komentar menjelaskan *mengapa*, bukan *apa*.

## 7. Konten

Bab dinomori `01`…`08` (slug: `01-masalah-tas`, dst). Frontmatter MDX: `title`, `order`, `summary`, `objectives`, `refs`. Referensi ditulis `[ref:id]` dan harus ada di `docs/references.md`. Istilah baru ditulis tebal sekali, lalu masuk glosarium.

## 8. Git

Cabang `phase-N-nama`; PR kecil; pesan commit Conventional Commits (Inggris). `main` hanya menerima lewat PR dengan CI hijau.
