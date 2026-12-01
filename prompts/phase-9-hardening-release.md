# Phase 9 — Pengerasan, mode presentasi, dan rilis

Kamu bekerja di repo "Knapsack Lab". Baca `AGENTS.md`, `docs/security.md` (seluruhnya, terutama §10), `docs/mobile-ux.md`, `docs/adr/0003`. Kerjakan **hanya** phase ini. Prasyarat: Phase 8 ter-merge.

## Tujuan

Situs siap tampil di depan kelas dan dipublikasikan dengan keamanan, performa, dan cadangan offline yang terbukti.

## Tugas

1. **Audit keamanan** memakai tabel §10 `docs/security.md`. Jalankan setiap cek, catat hasil di `docs/SECURITY-AUDIT.md` (perintah, keluaran ringkas, lulus/gagal). Perbaiki yang gagal; jangan melonggarkan kebijakan.
2. **Pin GitHub Actions ke SHA commit** (Dependabot akan memperbarui). Tinjau `permissions` tiap job (`contents: read`). Pastikan tanpa `pull_request_target` dan tanpa secret.
3. **Dependency:** `npm audit --audit-level=high` dan `pip-audit` bersih; tinjau pohon dependency, hapus yang tak dipakai.
4. **Mode presentasi** `?present=1` (M14 di `docs/mobile-ux.md`): font ≥ 125%, navigasi sekunder disembunyikan, kontras tinggi, kontrol besar; tema terang. Uji e2e.
5. **Performa:** ukur Lighthouse mobile pada `/mulai`, satu halaman Lab, dan satu bab (minta persetujuan bila perlu menambah alat). Target: Performance ≥ 90, Accessibility ≥ 95, LCP < 2.5 s, CLS < 0.1. Perbaiki yang meleset (pecah JS, preload font, gambar, dll.).
6. **Offline:** buktikan seluruh situs dan semua simulator berjalan dari `npm run build && npm run preview` tanpa internet (uji Playwright dengan jaringan diputus ke semua origin kecuali localhost). Tambahkan skrip `npm run bundle:offline` yang mengemas `web/dist` menjadi ZIP untuk cadangan. Dokumentasikan di README.
7. **Uji lintas browser:** Chromium, WebKit, Firefox (Playwright) untuk alur utama; daftar uji manual untuk satu iPhone/Safari dan satu Android/Chrome sungguhan di `docs/PRESENTATION-CHECKLIST.md` (termasuk mode hemat data, orientasi, zoom 200%).
8. **Deploy (dipandu):** tulis langkah menghubungkan repo ke Cloudflare Pages (perintah build, direktori keluaran `web/dist`, variabel `SITE_URL` dan `BASE_PATH`, versi Node) untuk dilakukan pemilik. Setelah URL hidup, verifikasi header dengan `curl -sI` dan konsol bersih di semua halaman. Cek batas free tier terbaru.
9. **Rilis:** isi lisensi (sesuai jawaban di `docs/OPEN-QUESTIONS.md`), finalkan `README.md`, `SECURITY.md`, `docs/STATUS.md`; buat tag `v1.0.0` dan catatan rilis (fitur, batas, keterbatasan yang diketahui).
10. Jangan membuat QR di situs; pemilik membuatnya dari URL final untuk slide.

## Batasan

Tidak ada fitur baru. Tidak melonggarkan CSP atau batas ukuran. Perubahan dependency hanya yang disetujui.

## Kriteria selesai

- `docs/SECURITY-AUDIT.md` lengkap dan semua cek lulus
- `npm run check` dan `npm run check:e2e` hijau di tiga browser; Lighthouse memenuhi target atau penyimpangan dijelaskan
- Mode presentasi dan paket offline terbukti
- Situs produksi memberi semua header dan nol pelanggaran CSP

## Laporan akhir

Tabel hasil audit; angka Lighthouse; keterbatasan yang diketahui; daftar tindakan manual untuk pemilik sebelum hari presentasi.
