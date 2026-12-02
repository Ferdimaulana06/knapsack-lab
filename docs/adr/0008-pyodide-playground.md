# ADR 0008 — Playground Pyodide (`/kode/playground`)

**Status:** diterima (disetujui eksplisit oleh pemilik proyek sebelum implementasi Phase 10b)

**Konteks.** Pengguna ingin mencoba menjalankan modul `knapsack_lab` Python asli langsung di browser pada rute `/kode/playground`, sambil tetap mempertahankan prinsip nol request pihak ketiga (tanpa CDN), performa mobile yang cepat untuk halaman lain, serta CSP ketat di seluruh situs.

**Keputusan.**
1. **Hosting mandiri (*self-hosted*, tanpa CDN)**:
   - Hanya berkas inti Pyodide (`pyodide.mjs`, `pyodide.asm.js`, `pyodide.asm.wasm`, `python_stdlib.zip`, `pyodide-lock.json`) dan salinan paket `python/knapsack_lab/*.py` yang ditempatkan di `web/public/pyodide/` dan `web/public/pyodide/knapsack_lab/`.
   - Tidak ada permintaan ke `cdn.jsdelivr.net` atau origin eksternal mana pun (sehingga tetap berfungsi pada cadangan offline).
   - Ukuran tiap berkas berada di bawah batas 25 MiB per berkas Cloudflare Pages.
2. **Muat malas dengan persetujuan eksplisit**:
   - Halaman `/kode/playground` **tidak** mengunduh Pyodide saat dibuka.
   - Pengguna harus menekan tombol **"Muat Python (± beberapa MB)"** terlebih dahulu (dengan informasi perkiraan ukuran unduhan untuk jaringan seluler) sebelum `pyodide.mjs` dan berkas `.wasm` dimuat.
   - Waktu muat di HP kelas menengah pada jaringan 4G diperkirakan beberapa detik saat pertama kali; hasil cache browser berlaku untuk pemakaian berikutnya.
3. **Dampak & isolasi CSP**:
   - WebAssembly Pyodide membutuhkan `'wasm-unsafe-eval'` pada direktif `script-src`.
   - `web/public/_headers` mempertahankan CSP ketat (`script-src 'self' <HASH>`) untuk rute `/*`, dan **hanya** melonggarkan `script-src` dengan `'wasm-unsafe-eval'` pada blok rute `/kode/playground` dan `/kode/playground/*`.
   - `web/scripts/csp-hashes.mjs` memperbarui kedua blok `script-src` (`/*` tanpa `'wasm-unsafe-eval'`, `/kode/playground/*` dengan `'wasm-unsafe-eval'`) secara deterministik pasca-build.
4. **Keamanan eksekusi**:
   - Tidak ada input kode Python bebas (*arbitrary code execution*) dan tidak ada kode pihak ketiga.
   - UI hanya menyediakan daftar fungsi tetap dari `knapsack_lab` (`modmath`, `superincreasing`, `merkle_hellman`, `subset_sum`, `lattice`) dengan parameter terstruktur yang divalidasi sebelum dipanggil.

**Konsekuensi.**
- Ukuran `web/dist` dan `web/knapsack-lab-offline.zip` bertambah oleh aset inti Pyodide (~15–18 MB total).
- Halaman lain (`/`, `/mulai`, `/belajar/*`, `/lab/*`, `/kode`, `/analisis`, `/quiz/*`) tetap memiliki CSP tanpa `'wasm-unsafe-eval'` dan tanpa unduhan Pyodide.
