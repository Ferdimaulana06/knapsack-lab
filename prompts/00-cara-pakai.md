# Cara Pakai Bundel Ini di Antigravity

## A. Siapkan repo baru (kamu, manual, sekali saja)

1. Buat repo GitHub baru **kosong** (saran nama: `knapsack-lab`, tanpa README/ .gitignore/ lisensi bawaan GitHub). Repo lama `knapsack-cryptography-lab` jangan diubah; biarkan sebagai arsip tugas awal.
2. Clone repo baru ke komputer, lalu salin **seluruh isi bundel ini ke root repo**. Perhatikan folder tersembunyi `.agents/` dan `.github/` ikut tersalin (macOS: Cmd+Shift+. untuk menampilkannya).
3. Commit dan push: `git add . && git commit -m "docs: add project specification and agent prompts" && git push`.
4. Setelan GitHub (Settings repo):
   - Akun GitHub-mu memakai **2FA**.
   - Code security: aktifkan **Dependabot alerts**, **secret scanning + push protection**, **private vulnerability reporting**.
   - Branch `main`: wajib lewat Pull Request. Setelah CI ada (Phase 2), jadikan status check CI wajib.
5. Jawab `docs/OPEN-QUESTIONS.md` yang sudah kamu tahu (lisensi, tanggal presentasi). Sisanya boleh menyusul.

## B. Siapkan Antigravity

1. Buka folder repo di Antigravity.
2. Antigravity membaca `AGENTS.md` otomatis (selalu aktif) dan `.agents/rules/*.md`. File di `rules/` **wajib** berfrontmatter `trigger`; kalau salah, aturan dibuang diam-diam. Phase 0 meminta agent memverifikasi ini; cek juga di panel aturan/customization Antigravity versimu (nama menu bisa berbeda antarversi). `AGENTS.md` dibatasi 24.000 byte per file, jadi jangan dibengkakkan; rincian ada di `docs/`.
3. Gunakan mode perencanaan (planning) jika tersedia. Minta agent menyajikan rencana dulu dan baca sebelum menyetujui.
4. Untuk perintah terminal, pilih kebijakan yang **meminta persetujuan** setidaknya saat agent memasang dependency. Dependency baru di luar daftar `docs/architecture.md` §3 harus kamu setujui sendiri.

## C. Menjalankan satu phase

1. Buat branch: `git switch -c phase-N-nama`.
2. Buka `prompts/phase-N-….md`, salin **seluruh isinya** ke agent.
3. Baca rencananya. Jika menyimpang dari batasan di prompt, koreksi sebelum eksekusi.
4. Setelah selesai, **jalankan sendiri** perintah di bagian Verifikasi (jangan hanya percaya laporan agent).
5. Periksa sendiri hal yang paling sering salah:
   - `git diff main -- shared/test-vectors` (vector tidak boleh berubah demi meloloskan tes, kecuali Phase 1)
   - `git diff main -- web/package.json python/pyproject.toml` (dependency baru?)
   - `web/public/_headers` (tidak ada pelonggaran CSP tanpa ADR)
   - isi konten: klaim bersumber `[ref:…]`, tidak ada `TODO-VERIFY` tersisa
6. Commit, push, buka PR (template tersedia), tunggu CI hijau, merge ke `main`. Lanjut phase berikutnya dari `main` yang bersih. Jangan jalankan dua phase paralel.

## D. Titik berhenti yang sengaja ada (cek manusia)

- Akhir **Phase 0**: baca laporan kontradiksi dokumen.
- Akhir **Phase 4**: lihat tangkapan layar identitas visual dan setujui sebelum membangun simulator.
- Akhir **Phase 5**: irisan vertikal pertama; evaluasi arsitektur sebelum diperbanyak.
- **Phase 8**: kamu harus memutuskan kode pihak ketiga mana yang direview dan lisensinya.

## E. Jalur minimum jika waktu mepet

Phase 0 → 1 → 2 → 3 → 4 → 5 → 6 (hanya MerkleHellmanStepper dan SubsetSum) → 7 (hanya Attack Lab, tanpa CTF Sandbox) → 8 (hanya `/mulai`, bab 04/06/07, `/kode`, `/analisis`) → 9. Phase 10 dilewati.

## F. Jika agent keluar jalur

Tempel pola ini: "Berhenti. Baca ulang AGENTS.md aturan emas nomor N dan docs/X.md bagian Y. Jelaskan apa yang kamu langgar, kembalikan perubahan yang melanggar, lalu lanjutkan sesuai kriteria selesai phase."

## G. Cadangan hari presentasi

Simpan folder `web/dist` hasil `npm run build` sebagai ZIP di HP/laptop. Jalankan lokal dengan `npm run preview`. Buka juga URL produksi di satu iPhone dan satu Android sebelum tampil. Buat QR ke URL final di slide (QR dibuat di luar situs).
