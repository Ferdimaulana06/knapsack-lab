# Design System

## Konsep: angka sebagai panjang balok

Seluruh bahasa visual diturunkan dari satu ide: **setiap bilangan adalah balok yang panjangnya sebanding nilainya.**

- Deret superincreasing terlihat langsung: setiap balok lebih panjang dari tumpukan semua balok sebelumnya.
- Greedy terlihat sebagai memasukkan balok terbesar yang muat ke penggaris target.
- Perkalian modular terlihat sebagai penggaris yang "terlipat" di setiap kelipatan q.
- Kunci publik terlihat sebagai balok berantakan tanpa pola.
- Knapsack optimasi: balok bobot mengisi tas berkapasitas W.

Warna **berarti peran**, bukan dekorasi.

## Token (titik awal; semua kontras harus lulus uji otomatis `contrast-check.mjs`)

| Token | Nilai | Peran |
|---|---|---|
| `--paper` | `#F6F1E7` | latar halaman (bukan putih murni) |
| `--paper-2` | `#EDE6D6` | panel, blok kode |
| `--ink` | `#1B1A17` | teks utama |
| `--ink-2` | `#4A463D` | teks sekunder |
| `--rule` | `#CFC6B2` | garis, pembatas |
| `--private` / `--private-bg` | `#0F6B6B` / `#D5E8E4` | kunci privat, jalur mudah |
| `--public` / `--public-bg` | `#A0451A` / `#F0DACB` | kunci publik, jalur sulit |
| `--accent` | `#23408E` | aksi, tautan, fokus |
| `--ok` / `--warn` / `--bad` | `#2F6B2F` / `#8A5A00` / `#A12B2B` | status |

Perhitungan kontras kasar terhadap `--paper` semuanya ≥ 4.5:1 untuk teks, tetapi **wajib diverifikasi otomatis**; jika ada yang gagal, gelapkan nilainya, jangan melonggarkan ambang. Mode gelap: struktur token disiapkan (CSS custom properties dalam satu berkas), tetapi tidak dikirim di MVP.

## Tipografi

Judul: **Newsreader** (serif, 600). Isi: **IBM Plex Sans** (400/500/600). Angka dan kode: **IBM Plex Mono** dengan `font-variant-numeric: tabular-nums`. Semua self-hosted (WOFF2, subset Latin, lisensi OFL disertakan). Ukuran dasar isi 18 px mobile; skala 1.25. Panjang baris ±65 karakter. Perubahan keluarga font memerlukan persetujuan.

## Layout

Kolom baca editorial dengan catatan tepi (definisi singkat) pada layar lebar; di mobile catatan tepi menjadi callout inline. Simulator boleh melebar keluar kolom baca. Hindari grid kartu seragam. Progres bab sebagai rel tipis, bukan bilah penuh warna.

## Komponen inti

`BlockRuler` (balok proporsional, penanda target, mode lipat-modulo) · `BitRow` · `NumberView` (angka tabular + salin) · `StepPlayer` (Mundur/Putar/Maju, narasi, kecepatan) · `ParamPanel` · `Callout` (Perhatikan · Kesalahan umum · Coba sendiri) · `PredictPrompt` (tebak dulu, lalu ungkap) · `CostMeter` (jumlah operasi nyata greedy vs brute force) · `QuizCard`. Seluruhnya tampil di `/dev/styleguide` (hanya dev).

Geometri `BlockRuler` memakai atribut SVG (`x`, `width`) bukan atribut `style`, demi CSP.

## Gerak

Hanya untuk menjelaskan: balok bergeser ke penggaris saat langkah greedy, balok "terlipat" saat modulo. Durasi pendek (≤ 300 ms), easing sederhana, nonaktif bila `prefers-reduced-motion`.

## Ikonografi dan ilustrasi

Set SVG kecil buatan sendiri berbasis balok dan penggaris. Tanpa emoji sebagai ikon. Tanpa pustaka ikon pihak ketiga tanpa persetujuan.

## Suara tulisan

Lugas, spesifik, hangat. Contoh buruk: "Belajar kriptografi dengan mudah dan menyenangkan!". Contoh baik: "Ambil angka 2, 3, 7, 14, 30. Tebak: angka mana yang dijumlah untuk mendapat 23?"

## Daftar periksa anti-template

- [ ] Tidak ada gradasi ungu-biru, glassmorphism, atau bayangan berat
- [ ] Hero bukan "judul + subjudul + dua tombol + tiga kartu"
- [ ] Warna hanya memakai token dengan makna
- [ ] Setiap halaman punya satu elemen visual khas (balok/penggaris) yang mengajarkan sesuatu
- [ ] Salinan menyebut angka dan aksi nyata, bukan slogan
- [ ] Tidak ada emoji sebagai ikon

## Keputusan (Phase 4)

- **Geometri `BlockRuler` & `CostMeter`:** seluruh dimensi memakai atribut SVG (`x`, `y`, `width`, `height`, `viewBox`) dan kelas CSS berbasis token; tidak ada atribut `style` inline (terverifikasi 0 di Playwright). Balok kecil diberi lebar minimum `14` unit SVG dan label angkanya diletakkan di kanan luar balok agar tetap terbaca.
- **Prop peran warna (`tone`):** komponen memakai prop `tone: "private" | "public" | "neutral"` alih-alih `role` agar tidak bertabrakan dengan atribut ARIA `role`.
- **Kontrol jempol `StepPlayer`:** pada layar `< 768 px`, `.kl-player-controls` menempel di bawah (`position: sticky; bottom: 0`) dengan `padding-bottom: calc(var(--space-2) + env(safe-area-inset-bottom))`, dan pintasan keyboard (`ArrowLeft`, `ArrowRight`, `Space`) dipasang langsung pada elemen kontrol interaktif agar lolos `jsx-a11y`.
- **Salin angka di `NumberView`:** menggunakan `navigator.clipboard.writeText` dengan cadangan pesan status manual bila Clipboard API diblokir/tidak tersedia.
- **Tangkapan layar styleguide:** tersimpan di `docs/design/styleguide-{mobile-small,mobile,tablet,desktop}.png`.
