# Phase 7 — Attack Lab + CTF Sandbox (Web Worker)

Kamu bekerja di repo "Knapsack Lab". Baca `AGENTS.md`, `docs/architecture.md` §8, `docs/security.md` §3–§4, `docs/content-outline.md` (bab 07 dan 08), `docs/references.md`. Kerjakan **hanya** phase ini. Prasyarat: Phase 6 ter-merge.

## Tujuan

Pengguna berperan sebagai penyerang dan **melihat sendiri** mengapa Merkle–Hellman jebol. Semua komputasi berat berjalan di Worker dengan batas, progres, dan tombol batal.

## Tugas

1. `web/src/workers/attack.worker.ts` memakai protokol di `docs/architecture.md` §8. Job: `bruteForce`, `mitm`, `equivalentKeys`. Anggaran langkah dan batas waktu; hasil parsial diberi label; `cancel` menghentikan pekerjaan. Worker dibundel same-origin (CSP `worker-src 'self'`; verifikasi tanpa pelanggaran). Uji perilaku di Chromium, WebKit, dan Firefox pada Playwright.
2. `AttackLab` dengan alur cerita bertahap:
   1. **Coba manual** pada kunci publik contoh {34,51,58,55,22} dan C = 147 (tebak himpunan bagian).
   2. **Brute force**: slider n dengan hitungan operasi nyata vs kurva 2ⁿ; batas n sesuai `security.md`; tombol batal.
   3. **Meet-in-the-middle**: bandingkan hitungan dan memori dengan brute force.
   4. **Kunci setara**: jalankan `equivalentKeys` pada kunci publik contoh dengan q′ < 2000; tampilkan jumlah (harus **1623**), 10 contoh pertama, dan demo bahwa salah satu kunci setara mendekripsi pesan. Labeli jujur: "Ini ilustrasi **ide** Shamir (trapdoor setara), bukan algoritma polinomial aslinya." `[ref:shamir1984]`.
   5. **Kepadatan (density)**: penjelasan statis + perhitungan `density`; sebut serangan lattice sebagai konsep dengan referensi (`[ref:lo1985]`), **tanpa** mengklaim kita mengimplementasikannya.
3. `CtfSandbox` (`/lab/ctf`): form (kunci publik, ciphertext, opsional n) dengan parse ketat (regex → `BigInt`), batas ≤ 512 digit per angka dan ≤ 128 elemen. Pilih metode otomatis: n ≤ 22 brute force, n ≤ 36 MITM, lebih dari itu → jelaskan bahwa perlu lattice (belum tersedia) dan tolak dengan sopan. Tampilkan metode, langkah, waktu, dan hasil.
4. **Mode Tantangan**: tiga instance yang dibangkitkan deterministik dari seed tetap (berbeda ukuran n); jawaban diverifikasi dengan **mengenkripsi ulang** kandidat dan membandingkan ciphertext, bukan dengan menyimpan jawaban.
5. Sematkan versi ringkas pada bab 07 dan 08 (teks lengkap di Phase 8). Banner "Hanya untuk belajar".
6. Tes: e2e empat viewport untuk semua alur; uji batal; uji batas (ditolak dengan pesan); uji input berbahaya (angka sangat panjang, karakter non-digit, daftar sangat besar) tidak membekukan halaman; axe; nol pelanggaran CSP. Ukur waktu terburuk di profil CPU terlambat (Playwright CPU throttling) dan catat batas final di `docs/STATUS.md`.

## Batasan

Tanpa LLL/lattice (opsional Phase 10). Tanpa dependency baru. Tanpa komputasi di main thread selain parse dan render. Jangan mengubah batas keamanan ke arah lebih longgar tanpa ADR.

## Kriteria selesai

- Plaintext dipulihkan dari kunci publik contoh tanpa kunci privat lewat brute force **dan** lewat kunci setara
- UI tetap responsif (tanpa freeze > 100 ms di main thread) saat serangan berjalan; batal bekerja
- `npm run check` dan `npm run check:e2e` hijau

## Laporan akhir

Batas ukuran final dan waktu terburuk terukur; hal-hal yang sengaja tidak diimplementasikan (lattice) dan bagaimana UI menjelaskannya dengan jujur.
