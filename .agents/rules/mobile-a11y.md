---
trigger: glob
globs: web/src/components/**,web/src/lab/**,web/src/pages/**,web/src/layouts/**,web/src/styles/**
---

# Aturan UI mobile & aksesibilitas (rincian di docs/mobile-ux.md)

- Desain mobile-first. Uji di lebar 360, 390, 768, 1280. Tidak boleh ada scroll horizontal halaman.
- Target sentuh minimal 44×44 px. Input berukuran font ≥ 16 px (mencegah zoom otomatis iOS).
- Tidak ada fungsi yang hanya bisa lewat hover. Semua aksi punya padanan keyboard dan sentuh.
- Bilangan panjang harus bisa wrap (`overflow-wrap: anywhere`) dan punya tombol salin.
- Kontrol stepper simulator (Mundur / Putar / Maju) ada di zona jempol (bawah layar) pada layar sempit.
- Warna tidak boleh menjadi satu-satunya pembeda: tambahkan label, pola, atau ikon.
- Kontras teks ≥ 4.5:1 (WCAG 2.2 AA). Fokus keyboard selalu terlihat.
- Narasi langkah simulator memakai `aria-live="polite"`. Hormati `prefers-reduced-motion`.
- Halaman teks hampir tanpa JavaScript; island React hanya untuk simulator, dimuat malas (`client:visible`).
- Setiap komponen baru: uji Playwright pada proyek mobile + pemindaian axe.
