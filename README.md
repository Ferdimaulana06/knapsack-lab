# Knapsack Lab

Website belajar interaktif (Bahasa Indonesia) tentang **Knapsack Problem**, **Subset Sum**, dan **Merkle–Hellman Cryptosystem**: materi bertahap, simulator langkah-demi-langkah, penjelasan kode Python, analisis kelemahan dengan demo serangan skala mini, dan quiz.

> **Hanya untuk belajar.** Merkle–Hellman sudah terbukti tidak aman. Jangan memakainya (atau situs ini) untuk melindungi data nyata.

## Status

Rilis **v1.0.0** — siap presentasi. Lihat [`docs/STATUS.md`](docs/STATUS.md) dan [`docs/PRESENTATION-CHECKLIST.md`](docs/PRESENTATION-CHECKLIST.md).

## Struktur

- `python/`: implementasi referensi, tes, dan generator test vector
- `shared/test-vectors/`: kontrak lintas bahasa (JSON)
- `web/`: situs (Astro + TypeScript)
- `docs/`: brief, arsitektur, keamanan, UX mobile, desain, konten
- `prompts/`: prompt per phase untuk AI coding agent

## Mulai cepat

### Prasyarat

- **Node.js** LTS aktif `22.23.4+` atau `24` dan **npm**
- **Python** ≥ 3.11
- **git**

### Menjalankan Web & Pemeriksaan Menyeluruh (Phase 2+)

Dari folder `web/`:

```powershell
npm ci
npm run dev          # server pengembangan
npm run check        # typecheck, lint, check:banned, contrast, vitest, build
npm run preview      # jalankan serve-dist.mjs dengan header CSP
npm run test:e2e     # Playwright mobile/desktop + axe + CSP
```

Dari root repo:

```powershell
npm run check        # Python (pytest, ruff, vectors --check) + web check
npm run check:e2e    # Playwright E2E (Chromium, Firefox, WebKit)
npm run bundle:offline # Bangun web/dist + kemas web/knapsack-lab-offline.zip
```

### Mode Presentasi & Cadangan Offline

- Tambahkan `?present=1` pada URL mana pun (mis. `/mulai/?present=1`) untuk mengaktifkan mode proyektor: font ≥ 125%, kontras tinggi tema terang, navigasi sekunder disembunyikan, dan kontrol lebih besar.
- Untuk cadangan offline, jalankan `npm run bundle:offline` lalu ekstrak `web/knapsack-lab-offline.zip` atau jalankan `npm --prefix web run preview`. Panduan deploy Cloudflare Pages tersedia di [`docs/PRESENTATION-CHECKLIST.md`](docs/PRESENTATION-CHECKLIST.md).

### Menjalankan Python (Phase 1+)

```powershell
cd python
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -e ".[dev]"
pytest
ruff check .
python -m knapsack_lab.vectors --check
```

## Lisensi dan kredit

Hak cipta dilindungi (*All rights reserved* — belum memilih lisensi terbuka sesuai [`docs/OPEN-QUESTIONS.md`](docs/OPEN-QUESTIONS.md)). Materi latar belakang dan model matematika: Tim Penyusun Mata Kuliah Kriptografi. Repo Python awal: https://github.com/Ferdimaulana06/knapsack-cryptography-lab
