# Outline Konten

Sumber awal: `docs/source/materi-kelompok.txt` (latar belakang, model matematika, contoh) dan README repo Python lama. Konten baru ditulis ulang dengan pola dan notasi dari `docs/conventions.md`.

## Pola setiap bab

Pertanyaan pemantik → intuisi (balok) → contoh angka → rumus (dengan nilai nyata) → **Coba sendiri** (simulator tertanam) → Kesalahan umum → Cek pemahaman (3–5 soal) → Lanjut.

## Bab dan prioritas

| Bab | Isi | Simulator tertanam | Prioritas |
|---|---|---|---|
| 01 Masalah Tas | 0/1 knapsack, mengapa kombinasi penting, contoh kargo B+D=90 | Knapsack 0/1 (brute/DP/greedy-rasio) | P0 |
| 02 Varian dan Model | bounded, unbounded, subset sum sebagai kasus khusus (vᵢ=wᵢ) | Pembanding varian | P1 |
| 03 Subset Sum | menjumlah mudah, menebak sulit, 2ⁿ, NP-complete (dan batasnya) | Subset Sum + CostMeter | P0 |
| 04 Superincreasing | kasus mudah; mengapa greedy pasti benar | SuperincreasingSolver | P0 (irisan vertikal) |
| 05 Trapdoor | fungsi satu arah, ide kunci publik | Perbandingan jalur pemilik vs penyerang | P1 |
| 06 Merkle–Hellman | keygen → enkripsi → dekripsi, mengapa q > Σw, mengapa r⁻¹ bekerja | MerkleHellmanStepper + Teks→Blok | P0 |
| 07 Mengapa Jebol | kunci setara (ide Shamir), low-density/lattice (konsep), brute force dan MITM | Attack Lab | P0 |
| 08 Knapsack di CTF | pola soal: kunci publik + ciphertext → flag; kapan brute force/MITM/lattice | CTF Sandbox | P1 |

Halaman lain: `/mulai` (P0), `/kode` (P0), `/analisis` (P0), `/quiz` (P1), `/glosarium` (P1), `/referensi` dan `/tentang` (P2).

## Halaman /mulai (lima menit untuk audiens)

Satu alur ringkas: (1) tebak dulu: pilih angka yang jumlahnya 23 dari {2,3,7,14,30}; (2) lihat greedy menyelesaikannya; (3) lihat angka yang sama "disamarkan" menjadi {34,51,58,55,22}; (4) enkripsi satu pesan 5-bit; (5) coba tebak balik tanpa kunci; (6) lihat mengapa tetap bisa dibongkar; tautan "Lanjut belajar". Harus selesai ≤ 5 menit di HP.

## Halaman /kode

Penjelasan per modul Python (`knapsack01`, `subset_sum`, `superincreasing`, `merkle_hellman`, `attacks`): tujuan, alur, fungsi kunci, keluaran contoh. Bagian "Review kode dari internet": kutipan pendek dari repo pihak ketiga (dengan lisensi terverifikasi dan atribusi) dan analisis kelemahannya. Kode tidak dieksekusi di situs.

## Halaman /analisis

Dua kelompok yang tidak dicampur: **A. Kelemahan implementasi** (brute force 2ⁿ, validasi, kunci hardcode, invers modular naif, pesan 5-bit, tanpa autentikasi, deterministik) dan **B. Kelemahan algoritma** (struktur tersembunyi → kunci setara; kepadatan rendah → lattice; varian iterasi; kriptografi modern sebagai pembanding). Ringkasan akhir berbentuk tabel untuk slide.

## Poin konsep yang wajib diajarkan dengan benar

1. Knapsack optimasi ≠ Subset Sum ≠ "knapsack cryptosystem" (yang terakhir memakai Subset Sum).
2. NP-complete adalah ukuran kasus terburuk. Kriptografi butuh kesulitan rata-rata dan instance tanpa struktur bocor; Merkle–Hellman gagal karena strukturnya bocor.
3. Greedy benar hanya untuk deret superincreasing; greedy-rasio tidak menjamin optimum di 0/1 knapsack umum.
4. Yang dipatahkan Shamir adalah versi dasar (satu putaran transformasi); varian lain punya serangan terpisah. Setiap klaim memakai `[ref:…]`.
5. Enkripsi blok di sini deterministik dan tanpa autentikasi.
6. Contoh toy (5 bit) tidak aman bahkan tanpa kelemahan struktural karena ruang pesan 32.

## Catatan akurasi materi kelompok

Contoh kargo pada materi mendaftar empat kombinasi "yang mungkin" padahal ada lebih banyak yang layak (mis. A+B). Hasil optimum (B+D = 90) benar. Simulator akan mendaftar semuanya; samakan teks bab agar tidak janggal. Beberapa simbol matematika pada berkas sumber hilang saat disalin (mis. ≤, ∈, Σ); rujuk model di `docs/conventions.md` dan README repo lama.
