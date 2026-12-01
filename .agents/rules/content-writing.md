---
trigger: glob
globs: web/src/content/**
---

# Aturan penulisan konten (rincian di docs/content-outline.md dan docs/references.md)

- Bahasa Indonesia yang lugas. Pembaca: mahasiswa yang belum pernah mendengar knapsack.
- Pola bab: pertanyaan pemantik → intuisi → contoh angka → rumus → coba sendiri (simulator tertanam) → kesalahan umum → cek pemahaman → lanjut.
- Angka dulu, rumus sesudahnya. Setiap simbol di rumus dijelaskan dengan nilai dari contoh yang sama.
- Pakai notasi dari docs/conventions.md. Jangan mengganti simbol antarbab.
- Setiap klaim sejarah/keamanan menyertakan ID referensi, misalnya `[ref:shamir1984]`. Tanpa sumber → `TODO-VERIFY`.
- Jangan menulis "semua sistem knapsack sudah dipatahkan". Yang terbukti: versi dasar Merkle–Hellman (Shamir) dan varian iterasi/berkepadatan rendah (lihat referensi). Klaim lain harus bersumber.
- Pisahkan jelas: kelemahan implementasi (kode) vs kelemahan algoritma (matematika).
- Tidak ada kalimat promosi generik. Setiap paragraf harus mengajarkan sesuatu atau memandu aksi.
- Setiap bab diakhiri 3 sampai 5 soal dengan penjelasan jawaban.
- Jangan salin paragraf dari sumber. Parafrase dan beri atribusi.
