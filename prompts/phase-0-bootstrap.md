# Phase 0 — Bootstrap repo dan tata kelola

Kamu bekerja di repo "Knapsack Lab". `AGENTS.md` sudah aktif; baca juga seluruh isi `docs/` dan `.agents/rules/`. Kerjakan **hanya** phase ini. Phase ini tidak menulis kode aplikasi dan tidak memasang dependency.

## Tujuan

Pastikan bundel spesifikasi koheren, aturan terbaca oleh Antigravity, dan kerangka repo siap.

## Tugas

1. **Verifikasi aturan.** Pastikan `AGENTS.md` < 24.000 byte. Pastikan tiap `.agents/rules/*.md` berfrontmatter valid (`trigger` salah satu dari `always_on | model_decision | glob | manual`; `description` ada untuk `model_decision`; `globs` ada untuk `glob`). Laporkan hasilnya per berkas.
2. **Tinjau dokumen.** Baca seluruh `docs/`. Tulis laporan singkat berisi: (a) kontradiksi atau ambiguitas antar dokumen, (b) bagian yang terlalu umum untuk dieksekusi, (c) risiko yang menurutmu terlewat. Simpan di `docs/PHASE-0-REVIEW.md`. Tambahkan pertanyaan untuk pemilik proyek ke `docs/OPEN-QUESTIONS.md`. **Jangan** mengubah aturan keamanan atau test vector; usulkan saja.
3. **Kerangka folder.** Buat folder kosong dengan `.gitkeep`: `python/knapsack_lab/`, `python/tests/`, `python/scripts/`, `shared/test-vectors/`, `web/`.
4. **Git.** Pastikan cabang bernama `main` dan semua berkas sudah ter-commit. Jangan mengatur remote.
5. **Lingkungan.** Laporkan versi `git`, `node`, `npm`, `python3` yang terpasang (jangan memasang apa pun). Tandai bila Node bukan LTS aktif atau Python < 3.11.
6. Perbarui bagian "Mulai cepat" di `README.md` dengan prasyarat (Node LTS aktif, npm, Python ≥ 3.11, git).

## Batasan

Tanpa dependency, tanpa kode aplikasi, tanpa mengubah aturan emas di `AGENTS.md`.

## Kriteria selesai

- Laporan verifikasi aturan tersaji
- `docs/PHASE-0-REVIEW.md` ada dan konkret (bukan pujian umum)
- Kerangka folder ada; `git status` bersih
- `docs/STATUS.md`: Phase 0 selesai

## Laporan akhir

Ringkas dalam ≤ 15 baris: hasil verifikasi aturan, tiga temuan terpenting dari tinjauan dokumen, pertanyaan yang butuh jawabanku.
