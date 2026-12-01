# UX Mobile dan Aksesibilitas

Audiens membuka situs lewat HP saat presentasi. Mobile bukan tambahan: desain dimulai dari 360 px. Setiap persyaratan punya nomor agar bisa dirujuk di PR dan tes.

## Persyaratan

| ID | Persyaratan |
|---|---|
| M1 | Breakpoint uji: 360, 390, 768, 1024, 1280. Tidak ada scroll horizontal pada halaman mana pun. |
| M2 | Target sentuh ≥ 44×44 px dengan jarak antar target ≥ 8 px. |
| M3 | Semua `input`, `select`, `textarea` berfont ≥ 16 px (mencegah zoom otomatis iOS). Gunakan `inputmode` yang tepat (`numeric` untuk angka, `text` untuk bit). |
| M4 | Tanpa fungsi hover-only. Tooltip diganti sentuh-untuk-buka atau teks tampil langsung. |
| M5 | Bilangan panjang: `overflow-wrap: anywhere`, angka tabular, tombol salin; tidak pernah memicu scroll horizontal halaman. |
| M6 | Tabel lebar: ubah jadi kartu bertumpuk di bawah 600 px, atau bungkus dengan wadah scroll horizontal dengan indikator bayangan dan label yang dapat difokus. |
| M7 | Simulator pada layar sempit tersusun vertikal: judul langkah → visual → narasi → parameter. Kontrol `Mundur · Putar/Jeda · Maju` menempel di bawah (zona jempol) dengan memperhatikan `env(safe-area-inset-bottom)`. |
| M8 | Visual balok (SVG) berskala-menyesuaikan lebar layar via `viewBox`; balok sangat kecil diberi label di luar balok dan lebar minimum yang tetap bisa disentuh. |
| M9 | Keyboard: ← / → untuk langkah, Spasi untuk putar/jeda, `Tab` urut logis, fokus selalu terlihat. |
| M10 | Narasi langkah di wilayah `aria-live="polite"`. Hormati `prefers-reduced-motion` (ganti animasi dengan transisi instan). |
| M11 | Kontras teks ≥ 4.5:1, komponen UI ≥ 3:1 (WCAG 2.2 AA). Warna bukan satu-satunya pembeda. |
| M12 | `lang="id"`, judul halaman unik, landmark (`header`, `nav`, `main`, `footer`), tautan lewati-ke-konten. Rumus KaTeX menyertakan keluaran MathML. |
| M13 | Orientasi bebas (portrait/landscape). Teks dapat diperbesar 200% tanpa kehilangan fungsi. |
| M14 | Mode presentasi `?present=1`: font ≥ 125%, sembunyikan navigasi sekunder, kontras tinggi, kontrol besar. Tema terang (proyektor ruang terang). |
| M15 | Tanpa popup/modal yang menjebak fokus kecuali dialog konfirmasi (dengan penjebak fokus dan `Esc`). |

## Anggaran performa (kelas HP menengah, jaringan 4G terlempar)

LCP < 2.5 s, CLS < 0.1, INP < 200 ms. Halaman teks hampir tanpa JS. Halaman Lab: JS awal ≤ 200 KB gzip, island memakai `client:visible`, Worker dimuat saat dibutuhkan. Font: subset Latin, `font-display: swap`, hanya bobot yang dipakai, di-preload maksimal dua berkas.

## Pola komponen penting di mobile

- **BlockRuler**: satu baris balok dengan skala-menyesuaikan; jika jumlah elemen > 8 tampilkan bergulir dengan pengait gulir (`scroll-snap`) dan penunjuk posisi, tetapi ringkasan angka tetap terbaca sebagai teks.
- **BitRow**: kotak bit ≥ 44 px, dapat diketuk untuk membalik bit (di Mode Eksplor) dengan label aksesibel ("bit 3, nilai 1").
- **ParamPanel**: lipat (accordion) di bawah visual; parameter yang sering diubah (n, pesan) selalu terlihat.
- **Kesalahan**: tampil di dekat input dengan teks, bukan hanya warna, dan dibacakan lewat `aria-live`.

## Matriks uji

Playwright: `mobile-small` 360×640, `mobile` 390×844, `tablet` 768×1024, `desktop` 1280×800. Tiap halaman: nol pelanggaran axe serius/kritis, nol scroll horizontal, nol pelanggaran CSP. Uji manual sebelum presentasi: satu iPhone/Safari dan satu Android/Chrome sungguhan, mode hemat data, layar terkunci portrait.
