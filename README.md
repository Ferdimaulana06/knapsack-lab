# Knapsack Lab

Website belajar interaktif (Bahasa Indonesia) tentang **Knapsack Problem**, **Subset Sum**, dan **Merkle–Hellman Cryptosystem**: materi bertahap, simulator langkah-demi-langkah, penjelasan kode Python, analisis kelemahan dengan demo serangan skala mini, dan quiz.

> **Hanya untuk belajar.** Merkle–Hellman sudah terbukti tidak aman. Jangan memakainya (atau situs ini) untuk melindungi data nyata.

## Status

Sedang dibangun bertahap. Lihat [`docs/STATUS.md`](docs/STATUS.md).

## Struktur

- `python/`: implementasi referensi, tes, dan generator test vector
- `shared/test-vectors/`: kontrak lintas bahasa (JSON)
- `web/`: situs (Astro + TypeScript)
- `docs/`: brief, arsitektur, keamanan, UX mobile, desain, konten
- `prompts/`: prompt per phase untuk AI coding agent

## Mulai cepat

### Prasyarat

- **Node.js** LTS aktif (mis. v22 atau v24) dan **npm**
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
npm run check:e2e    # Playwright E2E
```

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

TODO: lisensi kode dan konten (lihat `docs/OPEN-QUESTIONS.md`). Materi latar belakang dan model matematika: anggota kelompok. Repo Python awal: https://github.com/Ferdimaulana06/knapsack-cryptography-lab
