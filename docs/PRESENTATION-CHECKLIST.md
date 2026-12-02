# Daftar Periksa Presentasi & Panduan Deploy

Dokumen ini berisi daftar uji manual pada perangkat HP sungguhan sebelum hari presentasi serta panduan deploy ke Cloudflare Pages dan cadangan offline.

## 1. Uji Manual Perangkat Sungguhan (sebelum hari H)

Lakukan uji pada **satu iPhone (Safari)** dan **satu Android (Chrome)** terhadap URL produksi (atau `npm run preview` lewat LAN):

| # | Skenario Uji | iPhone / Safari | Android / Chrome | Catatan |
|---|---|---|---|---|
| 1 | Buka `/mulai/` dan selesaikan alur 5 menit tanpa zoom paksa | [ ] | [ ] | Pastikan selesai ≤ 5 menit |
| 2 | Tidak ada scroll horizontal pada `/`, `/mulai/`, `/belajar/04-superincreasing/`, `/lab/`, `/lab/attack/`, `/analisis/` | [ ] | [ ] | Cek portrait & landscape |
| 3 | Ketuk tombol & kotak bit (`BitRow`) — nyaman disentuh tanpa salah pencet | [ ] | [ ] | Target sentuh ≥ 44 px |
| 4 | Fokus input angka/teks di iOS — halaman tidak zoom otomatis | [ ] | [ ] | Font input ≥ 16 px |
| 5 | Aktifkan **Mode Hemat Data** (*Low Data Mode* / *Data Saver*) | [ ] | [ ] | Font & KaTeX tetap terbaca, simulator tetap jalan |
| 6 | Ubah orientasi **Portrait ↔ Landscape** di tengah langkah simulator | [ ] | [ ] | `BlockRuler` tetap proporsional, kontrol bawah tidak menutupi teks |
| 7 | Perbesar teks browser ke **Zoom 200%** | [ ] | [ ] | Semua tombol dan narasi tetap dapat diakses tanpa terpotong |
| 8 | Mode presentasi **`?present=1`** pada proyektor ruang terang | [ ] | [ ] | Teks besar (≥ 125%), navigasi sekunder tersembunyi, kontras tinggi |
| 9 | Konsol bersih & tanpa request ke domain pihak ketiga | [ ] | [ ] | Cek via DevTools / Web Inspector |

## 2. Panduan Deploy ke Cloudflare Pages (untuk Pemilik Repo)

1. Masuk ke **Cloudflare Dashboard → Workers & Pages → Create → Pages → Connect to Git**.
2. Pilih repositori `knapsack-lab` (branch `main`).
3. Isi pengaturan build:
   - **Framework preset**: `None` (atau `Astro`, lalu sesuaikan perintah di bawah)
   - **Build command**: `cd web && npm ci && npm run build`
   - **Build output directory**: `web/dist`
   - **Root directory**: *(kosongkan / root repo)*
4. Tambahkan **Environment variables** (Production & Preview):
   - `NODE_VERSION` = `24`
   - `SITE_URL` = `https://<nama-proyek>.pages.dev` (atau domain kustom Anda)
   - `BASE_PATH` = `/`
5. Klik **Save and Deploy**.
6. Setelah URL aktif, verifikasi header HTTP dan konsol dari terminal:
   ```bash
   curl -sI https://<nama-proyek>.pages.dev/
   ```
   Pastikan header berikut muncul pada respons:
   - `Content-Security-Policy` (mengandung `default-src 'self'`, `frame-ancestors 'none'`, dan hash `'sha256-...'`)
   - `X-Content-Type-Options: nosniff`
   - `Referrer-Policy: no-referrer`
   - `Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=(), serial=()`
   - `Cross-Origin-Opener-Policy: same-origin`
   - `Strict-Transport-Security: max-age=31536000`
7. Buat QR code untuk slide presentasi **secara terpisah** dari URL final (jangan menanamkan QR di situs).

### Catatan Batas Free Tier Cloudflare Pages

- Bandwidth situs statis: tidak dibatasi pada paket gratis.
- Build: 500 build per bulan, 1 build bersamaan.
- Ukuran situs: hingga 20.000 berkas per deployment, maks 25 MiB per berkas (ukuran `web/dist` proyek ini jauh di bawah batas tersebut).

## 3. Cadangan Offline (Jika Wi-Fi Kelas Bermasalah)

1. Sebelum berangkat presentasi, buat arsip offline dari root repo atau `web/`:
   ```powershell
   npm run bundle:offline
   ```
   Perintah ini membangun `web/dist` dan mengemasnya menjadi `web/knapsack-lab-offline.zip`.
2. Di lokasi presentasi tanpa internet, ekstrak ZIP tersebut atau jalankan langsung dari repo:
   ```powershell
   npm --prefix web run preview
   ```
   Lalu buka `http://127.0.0.1:4321/?present=1` di browser proyektor.
