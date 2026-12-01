# Product Brief — Knapsack Lab

> Dokumen ini disusun ulang dari diskusi perancangan. Jika kamu punya draf Product Brief asli, gabungkan di sini lalu hapus catatan ini. Bila ada konflik, tanyakan pemilik proyek sebelum mengubah arah.

## Ringkasan

Knapsack Lab adalah website pembelajaran interaktif berbahasa Indonesia tentang **Knapsack Problem**, **Subset Sum Problem**, dan **Merkle–Hellman Cryptosystem**: materi bertahap, simulator yang menunjukkan *proses* (bukan hanya hasil), penjelasan kode Python, analisis kelemahan (termasuk demo serangan), dan quiz.

## Konteks

Proyek kelompok mata kuliah Kriptografi. Anggota yang menulis dokumen ini bertanggung jawab atas **kode program/demo** dan **analisis kelemahan**. Materi latar belakang dan model matematika berasal dari anggota lain (`docs/source/materi-kelompok.txt`). Website dibagikan ke audiens saat presentasi supaya mereka bisa mencoba sendiri lewat HP.

## Audiens dan skenario

| Audiens | Kebutuhan | Skenario utama |
|---|---|---|
| Teman sekelas (belum paham knapsack) | Mengerti dalam 5 menit, bisa mencoba | Scan QR di slide → `/mulai` di HP |
| Dosen/penilai | Kebenaran konsep, kedalaman analisis | Membuka Lab dan Analisis, memeriksa kode |
| Pembelajar mandiri | Jalur bertahap dari nol sampai serangan | Membaca bab 01 → 08, mengerjakan quiz |
| Penyaji (kamu) | Demo yang tidak gagal di depan kelas | Mode presentasi, cadangan offline |

## Tujuan

1. Pembaca paham perbedaan Knapsack optimasi, Subset Sum, dan sistem kunci publik berbasis knapsack.
2. Pembaca bisa mengikuti keygen → enkripsi → dekripsi Merkle–Hellman langkah demi langkah.
3. Pembaca *melihat sendiri* mengapa sistem ini jebol (demo serangan skala mini yang jujur).
4. Kode Python dan analisis kelemahannya mudah dipresentasikan.

## Bukan tujuan (non-goals)

Tidak ada akun, backend, database, atau analytics. Bukan alat enkripsi sungguhan. Tidak mengajarkan kriptografi modern selain sebagai pembanding singkat. Tidak ada multi-bahasa di v1 (Indonesia saja). Tidak ada Pyodide/LLL di MVP.

## Cakupan

**MVP (P0)**: `/mulai`, bab 01, 03, 04, 06, 07, simulator Superincreasing, Subset Sum, Merkle–Hellman, Attack Lab dasar, halaman Kode, halaman Analisis, mode presentasi, cadangan offline.
**P1**: bab 02, 05, 08, Knapsack 0/1 penuh (bounded/unbounded), CTF sandbox, quiz per bab, glosarium.
**P2/opsional**: LLL/lattice, playground Pyodide, mode gelap, PWA.

## Kriteria sukses (terukur)

- Orang awam menyelesaikan `/mulai` ≤ 5 menit di HP tanpa bantuan.
- Keygen → enkripsi → dekripsi di web cocok 100% dengan semua test vector Python.
- Attack Lab memulihkan plaintext dari kunci publik contoh tanpa kunci privat.
- Lighthouse mobile: Performance ≥ 90 dan Accessibility ≥ 95 pada `/mulai` dan satu halaman Lab.
- Nol pelanggaran CSP di konsol; nol request pihak ketiga.
- Seluruh situs berjalan dari build lokal tanpa internet.

## Batasan

Gratis (hosting statis). Dikerjakan dengan AI coding agent (Antigravity) sehingga spesifikasi harus eksplisit. Harus terbaca baik di proyektor ruang terang dan layar HP kecil (360 px).

## Risiko utama

Kesalahan konsep (mis. "NP-complete berarti aman"), ketidaksinkronan Python vs TypeScript, overflow bilangan besar, UI beku saat brute force, klaim tanpa sumber, scope creep. Mitigasi ada di `docs/architecture.md`, `docs/security.md`, dan `docs/references.md`.
