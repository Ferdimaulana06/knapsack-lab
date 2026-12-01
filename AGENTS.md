# AGENTS.md — Knapsack Lab

Website belajar interaktif (Bahasa Indonesia) tentang Knapsack Problem, Subset Sum, dan Merkle–Hellman Cryptosystem. Situs statis, 100% sisi klien, gratis di-deploy. Dibuat untuk tugas kuliah kriptografi dan dipresentasikan ke audiens yang membuka lewat HP.

## Baca dulu (urutan)

1. `docs/product-brief.md` 2. `docs/architecture.md` 3. `docs/conventions.md`

Sebelum menyentuh area tertentu: `docs/security.md` (header, input, dependency, worker), `docs/mobile-ux.md` (UI), `docs/design-system.md` (visual), `docs/content-outline.md` + `docs/references.md` (konten). Status pekerjaan: `docs/STATUS.md`. Pertanyaan terbuka: `docs/OPEN-QUESTIONS.md`.

## Aturan emas

1. Kerjakan hanya phase yang diminta (`prompts/`). Jangan loncat phase atau menambah fitur di luar kriteria selesai.
2. `python/` adalah sumber kebenaran algoritma. `web/src/core` harus lolos test vector di `shared/test-vectors/`. Jangan pernah mengubah vector agar tes lulus: perbaiki kodenya, atau tanyakan.
3. Bilangan kunci/ciphertext = `BigInt` di TypeScript, `int` di Python. JSON menyimpannya sebagai string desimal. Dilarang memakai `Number` untuk nilai yang bisa melebihi 2^53.
4. `core/` murni: tanpa DOM, tanpa React, tanpa I/O. Algoritma mengembalikan hasil + trace langkah. UI hanya merender trace.
5. Klaim kriptografi/sejarah di konten harus bersumber: pakai ID dari `docs/references.md`. Jangan mengarang sitasi, tahun, atau angka. Jika ragu, tulis `TODO-VERIFY` dan laporkan.
6. Tidak ada resource pihak ketiga saat runtime: tanpa CDN, analytics, font eksternal, iframe, atau script eksternal. Semua aset self-hosted.
7. Tidak ada sink HTML mentah (`set:html`, `dangerouslySetInnerHTML`, `innerHTML`), `eval`, atau `new Function`. Input pengguna selalu dirender sebagai teks.
8. Acak untuk kunci memakai CSPRNG (`crypto.getRandomValues` / Python `secrets`) dengan rejection sampling. `Math.random` dilarang di `web/src`.
9. Dependency baru butuh persetujuan pengguna. Daftar yang disetujui ada di `docs/architecture.md` §3. Pakai lockfile dan `npm ci`.
10. Setiap perubahan perilaku disertai tes. Fitur UI disertai uji Playwright mobile + axe.
11. Situs ini edukasi, bukan kriptografi aman. Jangan pernah menulis atau menyiratkan bahwa Merkle–Hellman layak dipakai untuk melindungi data nyata.

## Bahasa

Teks untuk pengguna dan konten: Bahasa Indonesia. Identifier kode, nama berkas, komentar, dan pesan commit: Inggris. Istilah baku (superincreasing, trapdoor, ciphertext) tetap berbahasa Inggris dengan penjelasan Indonesia saat pertama muncul.

## Perintah kanonik (harus selalu bekerja)

- Python (dari `python/`): `pytest`, `ruff check .`, `python -m knapsack_lab.vectors --write` (tulis) dan `--check` (bandingkan, gagal jika beda).
- Web (dari `web/`): `npm run dev | build | preview | typecheck | lint | test | test:e2e | check:banned`
- Root: `npm run check` (semua kecuali e2e) dan `npm run check:e2e`.
- Bila perintah belum ada, buat sesuai phase yang sedang dikerjakan.

## Alur kerja

Rencana singkat → tes dulu untuk `core` → implementasi → jalankan perintah kanonik → perbarui `docs/STATUS.md` → commit kecil (Conventional Commits: `feat`, `fix`, `docs`, `test`, `chore`) di branch `phase-N-nama`.

Berhenti dan tanya pengguna bila: kebutuhan ambigu, perlu dependency baru, akan mengubah test vector, akan melonggarkan aturan keamanan, atau akan menampilkan kode pihak ketiga.

## Definition of Done

- Semua perintah kanonik hijau (termasuk `check:e2e` bila UI berubah)
- Tidak ada pelanggaran CSP di konsol, tidak ada request pihak ketiga
- Diuji di lebar 360, 390, 768, 1280; axe tanpa pelanggaran serius/kritis
- Tidak ada `TODO-VERIFY` tersisa kecuali sudah dilaporkan
- `docs/STATUS.md` diperbarui

## Peta repo

`python/` referensi + tes + generator vector · `shared/test-vectors/` JSON lintas bahasa · `web/` situs Astro · `docs/` spesifikasi · `prompts/` prompt per phase · `.agents/rules/` aturan konteks untuk Antigravity.
