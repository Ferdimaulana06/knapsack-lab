# Keamanan

## 1. Model ancaman (ringkas)

Situs statis tanpa backend, akun, atau data pengguna. Yang perlu dilindungi:

| Aset | Ancaman | Kontrol utama |
|---|---|---|
| Integritas situs | XSS, script pihak ketiga, supply chain npm/Actions | CSP ketat, tanpa pihak ketiga, dependency terbatas, CI least-privilege |
| Privasi pengunjung | Pelacakan tak sengaja, kebocoran input | Tanpa analytics, tanpa request keluar, input hanya diproses lokal |
| Ketersediaan saat presentasi | UI beku, CDN down, Wi-Fi buruk | Worker + anggaran, aset self-hosted, cadangan offline |
| Kebenaran edukasi | Orang mengira ini kripto aman | Banner, bahasa jujur, klaim bersumber |
| Repo | Akun diambil alih, secret bocor | 2FA, proteksi branch, secret scanning, tanpa secret di repo |

Mengajarkan atau mendemokan pemecahan sistem yang memang lemah (Merkle–Hellman, skala mini/CTF) adalah tujuan edukasi dan bukan kerentanan situs.

## 2. Header HTTP (`web/public/_headers`)

Baseline (agent memverifikasi dan menyesuaikan dengan hash inline script hasil build):

```
/*
  Content-Security-Policy: default-src 'self'; script-src 'self' <HASH-INLINE-SCRIPT>; style-src 'self'; style-src-attr 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self'; worker-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'; upgrade-insecure-requests
  X-Content-Type-Options: nosniff
  Referrer-Policy: no-referrer
  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=(), serial=()
  Cross-Origin-Opener-Policy: same-origin
  Strict-Transport-Security: max-age=31536000
```

Catatan keputusan:
- `style-src-attr 'unsafe-inline'` adalah satu-satunya pelonggaran yang diizinkan (KaTeX menghasilkan atribut `style`). Atribut style tidak mengeksekusi script. Semua geometri sendiri memakai atribut SVG.
- Fitur CSP bawaan Astro (`experimental.csp`, hadir sejak Astro 5.9 dan menurut dokumentasi v5 masih experimental) menambahkan hash lewat tag meta, tidak mendukung inline script secara default, dan tidak mendukung `<ClientRouter />`. Jangan memakai ClientRouter. Cek status fitur di versi Astro yang terpasang. Jika tidak memadai, buat `scripts/csp-hashes.mjs` yang menghitung sha256 semua inline script hasil build dan menulisnya ke `_headers`.
- `frame-ancestors` tidak berlaku lewat meta; karena itu header HTTP (host dengan dukungan `_headers`) adalah jalur utama.
- Di GitHub Pages (tanpa header kustom) gunakan tag meta CSP sebagai cadangan dan catat keterbatasannya di ADR 0003.

## 3. Input, batas ukuran, dan DoS sisi klien

| Item | Batas default | Catatan |
|---|---|---|
| Teks pesan | ≤ 256 karakter | Tolak yang lebih; jangan dipotong diam-diam |
| n pembangkit kunci di UI | 4 sampai 64 (bawaan 8) | |
| Angka di CTF sandbox | ≤ 512 digit per angka, ≤ 128 elemen | Parse ketat dengan regex lalu `BigInt` |
| Brute force serangan | n ≤ 22 bawaan, ≤ 24 dengan konfirmasi | Worker, progres, batal |
| Meet-in-the-middle | n ≤ 36, ≤ 2^18 entri per sisi | Batas memori |
| Pencarian kunci setara | q′ ≤ 2000 bawaan, ≤ 5000 maks | Contoh kunci publik (34,51,58,55,22) menghasilkan 1623 kunci setara di q′ < 2000 |
| DP knapsack | n ≤ 100, kapasitas ≤ 10 000, sel ≤ 1 000 000 | |

Angka di atas adalah titik awal. Agent mengukur di perangkat kelas menengah dan mencatat angka final di ADR; kasus terburuk target ≤ ~10 detik.

## 4. XSS dan rendering

Tidak ada sink HTML mentah. Input pengguna dirender sebagai teks. MDX hanya berasal dari repo (tepercaya); tidak ada fitur yang menerima MDX dari pengguna. `npm run check:banned` memindai `web/src` untuk `set:html`, `dangerouslySetInnerHTML`, `innerHTML`, `outerHTML`, `insertAdjacentHTML`, `eval(`, `new Function`, `document.write`, `Math.random` dan gagal bila ditemukan (kecuali daftar pengecualian eksplisit dengan alasan).

## 5. Pembangkit acak

`crypto.getRandomValues` dengan rejection sampling untuk rentang tak-pangkat-dua (hindari modulo bias); Python memakai `secrets`. Bahkan untuk demo: jangan mengajarkan kebiasaan buruk. Kunci contoh tetap (q=61, r=17) boleh hardcode karena memang contoh.

## 6. Penyimpanan

Hanya `localStorage` dengan awalan `kcl:v1:` untuk progres belajar. Saat dibaca: validasi skema, abaikan bila rusak, bungkus try/catch (dapat kosong/ditolak di mode privat). Tidak ada data pribadi. Tidak ada cookie.

## 7. Supply chain dan repo

- Dependency hanya dari daftar di `docs/architecture.md` §3. Lockfile wajib; CI memakai `npm ci`.
- `npm audit --audit-level=high` dan `pip-audit` di CI. Dependabot mingguan, dikelompokkan; tinjau diff sebelum merge.
- GitHub Actions: `permissions: contents: read`, tanpa `pull_request_target`, tanpa secret, versi dipin (SHA di Phase 9).
- Opsi pengerasan: `ignore-scripts=true` di `.npmrc` bila build tetap berjalan; catat hasilnya di ADR.
- Repo: aktifkan 2FA, proteksi branch `main` (PR wajib, CI wajib), secret scanning + push protection, Dependabot alerts, private vulnerability reporting. Tidak ada `.env`/secret di repo.

## 8. Kode dan aset pihak ketiga

Kode dari internet hanya ditampilkan sebagai kutipan teks pendek dengan atribusi dan lisensi yang sudah diverifikasi (catat di `docs/references.md`). Tidak pernah dieksekusi di situs. Font/gambar: hanya yang berlisensi bebas, lisensinya disimpan di repo.

## 9. Jujur soal keamanan (UX)

Halaman enkripsi/dekripsi/serangan menampilkan banner tetap: "Hanya untuk belajar. Merkle–Hellman sudah terbukti tidak aman. Jangan masukkan data rahasia." Jangan ada teks yang menyiratkan perlindungan nyata.

## 10. Daftar periksa rilis

| Cek | Cara | Hasil yang diharapkan |
|---|---|---|
| Header terpasang | `curl -sI https://<situs>/` | Semua header §2 ada |
| CSP bersih | Buka semua halaman di Chrome DevTools konsol | Nol pelanggaran |
| Tanpa pihak ketiga | Tab Network | Semua request ke origin sendiri |
| Pola terlarang | `npm run check:banned` | Lulus |
| Audit | `npm audit --audit-level=high`, `pip-audit` | Bersih |
| Lockfile | `npm ci` | Sukses tanpa perubahan |
| Axe | `npm run test:e2e` | Nol pelanggaran serius/kritis |
| Offline | `npm run build && npm run preview`, putus internet | Semua halaman dan simulator jalan |
| Secret | Pencarian pola kunci di repo + secret scanning | Nol temuan |
