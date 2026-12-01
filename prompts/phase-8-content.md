# Phase 8 — Konten penuh, halaman Kode, Analisis, dan Quiz

Kamu bekerja di repo "Knapsack Lab". Baca `AGENTS.md`, `docs/content-outline.md`, `docs/conventions.md`, `docs/references.md`, `.agents/rules/content-writing.md`, `docs/source/materi-kelompok.txt`, `docs/source/README.md`. Kerjakan **hanya** phase ini. Prasyarat: Phase 7 ter-merge. **Tanyakan dulu kepada pemilik proyek** (lihat tugas 6).

## Tujuan

Seluruh materi dapat dibaca dari awal sampai akhir, akurat, bersumber, dan konsisten dengan simulator.

## Tugas

1. Tulis bab 01, 02, 03, 05, 06, 07, 08 di `web/src/content/belajar/` dengan pola dan notasi dari dokumen; bab 04 sudah ada (tinjau konsistensi). Tulis ulang dari materi kelompok; jangan menyalin paragraf apa adanya. Sematkan simulator yang sudah ada.
2. `/mulai`: alur lima menit seperti di `docs/content-outline.md`; harus selesai ≤ 5 menit di HP tanpa bantuan (uji dengan e2e langkah-langkahnya).
3. `/kode`: penjelasan per modul Python (`knapsack01`, `subset_sum`, `superincreasing`, `merkle_hellman`, `attacks`): tujuan, alur, fungsi kunci, keluaran contoh. Kutipan kode ditampilkan dengan komponen `<Code>` bawaan Astro (disorot saat build), bukan dieksekusi.
4. `/analisis`: dua kelompok yang tidak dicampur (A. kelemahan implementasi, B. kelemahan algoritma), plus tabel ringkasan untuk slide. Akurasi klaim sesuai bagian "Poin konsep yang wajib diajarkan dengan benar" di `docs/content-outline.md`.
5. `/quiz`: bank soal di `content/quiz/*.json` (≥ 4 soal per bab, jawaban dengan penjelasan, skema divalidasi), halaman ringkasan progres.
6. **Review kode dari internet** (di `/kode`): tanyakan kepada pemilik proyek repo mana yang direview. Verifikasi lisensinya dari sumber aslinya dan catat di `docs/references.md` (URL, pemilik, lisensi, tanggal akses, bagian yang dikutip). Tampilkan hanya kutipan pendek (≤ 15 baris) dengan atribusi bila lisensi mengizinkan; jika tidak jelas, **hanya tautkan** dan jelaskan kelemahannya dengan kata-katamu sendiri. Jangan mengeksekusi kodenya.
7. `/glosarium` (istilah baku + tautan ke bab), `/referensi` (dari `docs/references.md`), `/tentang` (nama anggota dan kontribusi — tanya pemilik).
8. `web/scripts/check-content.mjs` (masuk `npm run check`): semua `[ref:id]` ada di referensi; tidak ada `TODO-VERIFY`; frontmatter lengkap; skema quiz valid; tautan internal valid; notasi tidak menyimpang dari daftar di `conventions.md` (cek sederhana).
9. Verifikasi klaim: untuk setiap entri di `docs/references.md` berstatus "perlu verifikasi", cari sumber aslinya dan perbarui sitasi, atau pertahankan status dan laporkan. Jangan mengarang rincian.

## Batasan

Tanpa dependency baru. Tanpa klaim tanpa sumber. Tanpa kalimat promosi generik. Jangan melonggarkan CSP.

## Kriteria selesai

- Semua rute pada `docs/architecture.md` §12 berisi konten nyata (kecuali yang ditandai P2 di outline)
- `npm run check` (termasuk `check-content`) dan `npm run check:e2e` hijau
- Daftar `TODO-VERIFY` kosong atau dilaporkan satu per satu
- Pemilik proyek menyetujui isi `/analisis` dan `/kode`

## Laporan akhir

Daftar klaim yang belum bisa diverifikasi; keputusan lisensi kode pihak ketiga; bagian materi kelompok yang kamu koreksi dan alasannya.
