---
trigger: model_decision
description: Gunakan saat membuat atau mengubah tampilan, komponen visual, warna, tipografi, animasi, ikon, atau layout halaman.
---

# Identitas visual (rincian di docs/design-system.md)

- Konsep: **angka sebagai panjang balok**. Setiap bilangan digambar sebagai balok dengan panjang sebanding nilainya.
- Warna berarti peran: teal = kunci privat/mudah, rust = kunci publik/tampak acak, ink-biru = aksi dan fokus. Jangan dipakai sebagai dekorasi.
- Gunakan token dari `web/src/styles/tokens.css`. Jangan menulis warna, ukuran font, atau spasi sembarang di komponen.
- Tipografi: Newsreader (judul), IBM Plex Sans (isi), IBM Plex Mono (angka dan kode) dengan angka tabular. Self-hosted.
- Dilarang: gradasi ungu-biru, glassmorphism, emoji sebagai ikon, hero + tiga kartu fitur, bayangan berlebihan, salinan generik ("Belajar kriptografi dengan mudah!").
- Layout editorial: kolom baca ±65 karakter, simulator boleh melebar keluar kolom. Hindari grid kartu seragam.
- Gerak hanya untuk menjelaskan (balok bergeser saat greedy). Hormati `prefers-reduced-motion`.
- Ikon: set SVG kecil buatan sendiri berbasis balok. Tidak memakai pustaka ikon pihak ketiga tanpa persetujuan.
