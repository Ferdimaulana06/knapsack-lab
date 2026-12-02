# Panduan Lengkap: Menjalankan, Deploy Gratis, dan Mengakses Knapsack Lab

Proyek **Knapsack Lab** sudah **selesai** (Phase 0–9 + Phase 10a Serangan Lattice LLL + Phase 10b Playground Pyodide). Dokumen ini memandu Anda langkah demi langkah dari nol sampai situs online dan siap dipakai presentasi.

---

## 1. Menjalankan di Komputer Lokal (dari Awal)

### Prasyarat
Pastikan sudah terpasang di komputer Anda:
- **Git**
- **Node.js** versi `22.23.4` atau lebih baru (disarankan `24` LTS) + `npm`
- **Python** versi `3.11` atau lebih baru

> **Catatan PowerShell (Windows):** jika perintah `npm` gagal dengan pesan `npm.ps1 cannot be loaded because running scripts is disabled`, jalankan sekali di terminal:
> ```powershell
> Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
> ```
> Alternatif: ganti semua `npm ...` menjadi `npm.cmd ...`.

### Langkah Instalasi & Menjalankan
Buka terminal (PowerShell di Windows / Terminal di macOS/Linux) di folder root proyek (`knapsack-lab-starter`):

1. **Siapkan Python (untuk tes & generator test vector):**
   ```powershell
   cd python
   python -m venv .venv
   .\.venv\Scripts\Activate.ps1
   pip install -e ".[dev]"
   cd ..
   ```
   *(Di macOS/Linux, ganti baris aktivasi menjadi `source .venv/bin/activate`.)*

2. **Pasang dependensi Web:**
   ```powershell
   cd web
   npm ci
   cd ..
   ```

3. **Pilih cara menjalankan di lokal:**
   - **Mode pengembangan (hot-reload saat edit kode):**
     ```powershell
     npm --prefix web run dev
     ```
     Lalu buka browser ke `http://localhost:4321`.
   - **Mode produksi lokal (lengkap dengan header keamanan CSP & build statis):**
     ```powershell
     npm --prefix web run build
     npm --prefix web run preview
     ```
     Lalu buka browser ke `http://127.0.0.1:4321`.

4. **Menjalankan seluruh pengujian (opsional untuk cek):**
   ```powershell
   npm run check        # cek Python, TypeScript, lint, keamanan, test vector, & build
   npm run check:e2e    # uji browser otomatis (Chromium, Firefox, WebKit)
   ```

---

## 2. Cara Deploy Gratis ke Cloudflare Pages (Online)

Kita menggunakan **Cloudflare Pages** karena gratis, *bandwidth* tidak dibatasi untuk situs statis, dan mendukung berkas `web/dist/_headers` sehingga seluruh kebijakan keamanan (CSP) berjalan penuh.

### Langkah A — Pastikan Kode Final Sudah di `main`
Seluruh kode final (Phase 0–10b) sudah digabungkan ke branch `main` dan di-push ke GitHub. Untuk memastikan salinan lokalmu juga mutakhir:

```powershell
git checkout main
git pull origin main
```

Jika kamu memakai salinan repo lain yang masih di branch phase, gabungkan dulu:

```powershell
git checkout main
git merge phase-10b-pyodide-playground
git push -u origin main --tags
```

### Langkah B — Hubungkan Repo ke Cloudflare Pages
1. Buka [dash.cloudflare.com](https://dash.cloudflare.com) lalu daftar/login (akun gratis cukup, tidak perlu kartu kredit).
2. Di menu kiri, pilih **Workers & Pages** → klik **Create** → tab **Pages** → **Connect to Git**.
3. Hubungkan akun GitHub Anda, lalu pilih repositori **knapsack-lab** ini.
4. Pada bagian **Build settings**, isi persis seperti berikut:
   - **Production branch**: `main`
   - **Framework preset**: `None`
   - **Build command**: `cd web && npm ci && npm run build`
   - **Build output directory**: `web/dist`
   - **Root directory**: *(biarkan kosong)*
5. Buka bagian **Environment variables** (tambahkan untuk **Production** dan **Preview**):
   - `NODE_VERSION` = `24`
   - `SITE_URL` = `https://<nama-proyek-anda>.pages.dev` *(sesuaikan dengan nama proyek Cloudflare Pages yang Anda pilih)*
   - `BASE_PATH` = `/`
6. Klik **Save and Deploy**.
7. Tunggu 1–2 menit. Setelah selesai, Cloudflare akan memberi URL publik seperti:
   `https://knapsack-lab.pages.dev`

### Langkah C — Verifikasi Setelah Online
Jalankan perintah ini di terminal setelah URL aktif untuk memastikan seluruh header keamanan terpasang:

```bash
curl -sI https://<nama-proyek-anda>.pages.dev/
```
Pastikan muncul header `Content-Security-Policy`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer`, `Permissions-Policy`, `Cross-Origin-Opener-Policy: same-origin`, dan `Strict-Transport-Security`.

### Alternatif — Jika yang terbuka adalah Cloudflare **Workers** (bukan Pages)

Jika dashboard membuat proyek berjenis **Worker** dengan deploy command `npx wrangler deploy`, kamu tidak perlu membuat ulang. Repo ini sudah menyertakan `wrangler.jsonc` yang menyajikan `web/dist` sebagai *static assets*, sehingga `_headers` (CSP) tetap berlaku.

1. Buka Worker → **Settings → Build**, lalu isi:
   - **Production branch**: `main`
   - **Build command**: `cd web && npm ci && npm run build`
   - **Deploy command**: `npx wrangler deploy`
   - **Root directory**: `/`
2. Pastikan **nama Worker** sama dengan `name` di `wrangler.jsonc` (`knapsack-lab`). Jika berbeda, sesuaikan salah satunya.
3. **Build variables tidak wajib diisi.** Node di image build Cloudflare sudah `24.x`, dan `SITE_URL`/`BASE_PATH` opsional karena situs ini tidak memakai canonical URL.
4. Klik **Deploy** / **Retry deployment**.
5. URL publik berbentuk `https://knapsack-lab.<subdomain>.workers.dev`.
6. Verifikasi header dan playground persis seperti Langkah C di atas.

---

## 3. Cara Orang Lain Mengakses & Cara Pakai Saat Presentasi

Setelah online di `https://<nama-proyek-anda>.pages.dev`, situs langsung bisa dibuka siapa saja lewat HP maupun laptop tanpa login.

### A. Untuk Audiens (Dibuka dari HP)
- Buat **QR Code** dari URL final (mis. arahkan langsung ke `https://<nama-proyek-anda>.pages.dev/mulai/`) dan tempelkan di slide pembuka presentasi.
- Audiens cukup memindai QR Code tersebut untuk mengikuti alur **Mulai 5 Menit** (`/mulai/`).

### B. Untuk Layar Proyektor Presenter
- Tambahkan **`?present=1`** di belakang URL mana pun, contoh:
  - `https://<nama-proyek-anda>.pages.dev/mulai/?present=1`
  - `https://<nama-proyek-anda>.pages.dev/lab/attack/?present=1`
- Mode `?present=1` otomatis memperbesar huruf (≥ 125%), menyembunyikan menu sekunder, dan menaikkan kontras tema terang agar jelas terbaca di proyektor ruang kelas.

### C. Peta Fitur Utama Situs
- **`/mulai`** — Tur interaktif 5 menit (cocok untuk pembukaan presentasi).
- **`/belajar`** — 8 bab materi lengkap (Knapsack 0/1 hingga CTF Knapsack) + quiz per bab.
- **`/lab`** — Simulator interaktif langkah-demi-langkah (Superincreasing, Knapsack 0/1, Subset Sum, Merkle–Hellman, Text Blocks, **Attack Lab** dengan Brute Force/MITM/Kunci Setara/LLL, dan **CTF Sandbox**).
- **`/kode`** — Penjelasan modul Python + **`/kode/playground`** untuk menjalankan kode Python `knapsack_lab` asli di browser via Pyodide.
- **`/analisis`** — Ringkasan kelemahan implementasi vs kelemahan algoritma (siap untuk bahan tanya-jawab dosen/audiens).
- **`/quiz`** — Bank soal per bab dengan progres tersimpan lokal di browser.

### D. Cadangan Jika Wi-Fi Kelas Mati (Offline)
Sebelum hari presentasi, buat paket offline:
```powershell
npm run bundle:offline
```
Hasilnya ada di `web/knapsack-lab-offline.zip`. Jika internet kelas bermasalah, cukup jalankan `npm --prefix web run preview` di laptop Anda lalu buka `http://127.0.0.1:4321/?present=1`.
