# Tinjauan Dokumen — Phase 0

Tinjauan ini memeriksa konsistensi antara `AGENTS.md`, `.agents/rules/*.md`, `README.md`, dan seluruh berkas di `docs/` sebelum implementasi dimulai.

## (a) Kontradiksi dan ambiguitas antar dokumen

1. **Rute indeks `/kode` dan `/quiz` vs rute `[slug]`**
   - `docs/architecture.md` §12 mendefinisikan `/kode/[slug]` dan `/quiz/[slug]`, sedangkan `docs/content-outline.md` menyebut `/kode` dan `/quiz` (tanpa `[slug]`) dan `docs/product-brief.md` menyebut "halaman Kode". Belum jelas apakah `/kode` dan `/quiz` perlu halaman indeks sendiri.
2. **Cakupan simulator Bab 01 di P0**
   - `docs/product-brief.md` §Cakupan (MVP P0) menyebut simulator: Superincreasing, Subset Sum, Merkle–Hellman, Attack Lab dasar — dan menempatkan "Knapsack 0/1 penuh (bounded/unbounded)" di P1. Namun `docs/content-outline.md` menandai Bab 01 (*Masalah Tas*) sebagai **P0** dengan simulator tertanam `Knapsack 0/1 (brute/DP/greedy-rasio)`.
3. **Contoh kanonik `W = (2,3,7,14,30), q = 61, r = 17` terpecah di beberapa berkas**
   - `docs/conventions.md` §2 memakai `B = (34, 51, 58, 55, 22)` untuk pesan `10110` (`C = 147`), sementara nilai `W`, `q`, `r` asalnya disebut terpisah di `docs/security.md` §5 dan `docs/source/README.md`. Tidak bertentangan, tetapi berisiko tidak seragam jika tidak dirujuk dari satu tempat.
4. **Aturan branch `main` vs instruksi Phase 0**
   - `docs/conventions.md` §8 menyatakan `main` hanya menerima lewat PR dengan CI hijau dan pekerjaan memakai `phase-N-nama`, sedangkan Phase 0 meminta commit langsung di `main` (wajar untuk bootstrap sebelum CI dibuat di Phase 2).

## (b) Bagian yang terlalu umum untuk dieksekusi langsung

1. **Skema final `Trace<R>` dan cakupannya di test vector (`docs/architecture.md` §6–7)**
   - Baru berupa sketsa TypeScript (`state: Readonly<Record<string, unknown>>`). Belum ditetapkan apakah `shared/test-vectors/*.json` hanya menguji `result` dan `stats.operations`, atau juga urutan `steps`.
2. **Detail algoritma pencarian kunci setara (`docs/security.md` §3 & `docs/content-outline.md` Bab 07)**
   - Batas `q′ ≤ 2000` bawaan (`≤ 5000` maks) sudah ada, tetapi metode pencariannya (apakah enumerasi `(q′, r′)` skala mini atau konstruksi berbasis pertidaksamaan Shamir) belum dirinci.
3. **Anggaran langkah dan timeout Web Worker (`docs/architecture.md` §8 & `docs/security.md` §3)**
   - Target waktu "≤ ~10 detik" sudah ada, namun nilai default `budget` (jumlah operasi/langkah) per jenis job (`brute_force`, `mitm`, `equivalent_key`, `dp_knapsack`) belum ditetapkan.
4. **Spesifikasi `check-banned.mjs`, `contrast-check.mjs`, dan `csp-hashes.mjs` (`docs/architecture.md` §4, `docs/security.md` §2)**
   - Belum ada daftar pasangan token yang wajib lulus uji kontras di `contrast-check.mjs` maupun daftar pengecualian sah untuk `check-banned.mjs`.
5. **Perilaku mode presentasi `?present=1` (`docs/mobile-ux.md` M14)**
   - Belum dirinci elemen mana saja yang tergolong "navigasi sekunder" dan apakah parameter `?present=1` dipertahankan saat berpindah halaman.

## (c) Risiko yang terlewat

1. **PowerShell ExecutionPolicy pada lingkungan Windows**
   - Di mesin Windows saat ini (`npm.ps1` diblokir oleh kebijakan eksekusi PowerShell), perintah `npm` langsung di PowerShell gagal kecuali dijalankan lewat `npm.cmd` atau `cmd /c npm`. Skrip/dokumentasi pengembang perlu memperhitungkan hal ini.
2. **`upgrade-insecure-requests` di `_headers` saat presentasi offline via IP LAN**
   - Jika cadangan offline (`npm run preview`) dibuka dari HP lewat IP LAN HTTP (bukan `localhost`), header `upgrade-insecure-requests` dapat memaksa browser meng-upgrade aset ke HTTPS yang tidak tersedia.
3. **Seluruh entri di `docs/references.md` masih berstatus `perlu verifikasi`**
   - Delapan referensi (`mh1978` s.d. `cacchiani2022`) belum diverifikasi ke sumber asli. Jika ditunda hingga akhir, ada risiko klaim konten harus direvisi mendekati presentasi.
4. **Belum ada snapshot kode/README repo Python lama di `docs/source/`**
   - Beberapa dokumen merujuk keluaran skrip dan kasus uji dari repo lama (`knapsack-cryptography-lab`), namun berkasnya belum ada di `docs/source/` (baru `materi-kelompok.txt`).
5. **Belum ada batas ukuran bundle otomatis di CI**
   - `docs/mobile-ux.md` menargetkan JS awal ≤ 200 KB gzip, tetapi `docs/architecture.md` §10 belum memasukkan pengecekan ukuran bundle ke job CI `web`.
