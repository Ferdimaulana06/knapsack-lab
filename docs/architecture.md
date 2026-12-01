# Arsitektur

## 1. Prinsip

1. **Python = oracle.** Algoritma didefinisikan dan diuji di `python/`. Python menghasilkan test vector.
2. **Vector = kontrak.** `shared/test-vectors/*.json` dipakai oleh pytest dan Vitest. CI meregenerasi vector dan gagal bila ada perbedaan.
3. **Trace-first.** Algoritma mengembalikan `hasil + langkah`. UI hanya memutar langkah.
4. **Statis dan klien-saja.** Tidak ada server, akun, atau pelacakan.
5. **Konten terpisah dari kode.** Materi di MDX/data, bukan di dalam komponen.

## 2. Stack (alasan di `docs/adr/`)

Astro (output statis) · TypeScript `strict` · React hanya sebagai island untuk simulator · MDX · KaTeX dirender saat build · Vitest · Playwright + axe · ESLint + Prettier · npm · Python 3.11+ (stdlib saja) + pytest + ruff · Hosting: Cloudflare Pages (header lewat `_headers`).

## 3. Dependency yang disetujui

Web runtime: `astro`, `@astrojs/react`, `@astrojs/mdx`, `react`, `react-dom`, `katex`, `remark-math`, `rehype-katex`.
Web dev: `typescript`, `vitest`, `@playwright/test`, `@axe-core/playwright`, `eslint`, `typescript-eslint`, `eslint-plugin-jsx-a11y`, `prettier`, `prettier-plugin-astro`, `fast-check` (opsional).
Python runtime: stdlib saja. Python dev: `pytest`, `ruff`, `pip-audit`, `hypothesis` (opsional).
Font: berkas WOFF2 Newsreader, IBM Plex Sans, IBM Plex Mono (lisensi OFL) di `web/public/fonts/` beserta berkas lisensinya.

Selain itu → tanya dulu. Cek versi stabil terbaru dari dokumentasi resmi saat memasang, lalu kunci lewat lockfile.

## 4. Struktur direktori

```
knapsack-lab/
├── AGENTS.md  README.md  SECURITY.md  package.json (root, skrip "check")
├── .agents/rules/            aturan Antigravity (frontmatter wajib)
├── .github/                  workflows/ci.yml, dependabot.yml, pull_request_template.md
├── docs/                     spesifikasi, ADR, STATUS, OPEN-QUESTIONS, source/
├── prompts/                  prompt per phase
├── python/
│   ├── knapsack_lab/         modmath, knapsack01, knapsack_variants, subset_sum,
│   │                         superincreasing, merkle_hellman, textcodec, attacks, vectors
│   ├── scripts/              demo CLI (mempertahankan keluaran skrip lama)
│   ├── tests/
│   └── pyproject.toml
├── shared/test-vectors/      *.json
└── web/
    ├── astro.config.mjs  package.json  tsconfig.json  vitest.config.ts  playwright.config.ts
    ├── public/               _headers, robots.txt, fonts/
    ├── scripts/              check-banned.mjs, csp-hashes.mjs (bila diperlukan), contrast-check.mjs
    ├── tests/                e2e/ dan unit di samping berkas
    └── src/
        ├── core/             TS murni: modmath, algoritma, trace, random, textcodec, errors
        ├── workers/          pekerja untuk serangan/komputasi berat
        ├── lab/              komponen simulator (React islands)
        ├── components/       UI primitif (Astro/React)
        ├── layouts/  pages/  styles/ (tokens.css, global.css)
        └── content/          bab MDX, quiz, glosarium, strings
```

## 5. Aturan impor

`core` tidak mengimpor apa pun selain dirinya. `workers` mengimpor `core`. `lab` mengimpor `core`, `workers`, `components`. `pages` merakit `lab` + `content`. Tidak ada impor sebaliknya. Teks yang tampil ke pengguna berada di `content/`, bukan di `core/`; `core` memakai kode/kunci pesan.

## 6. Model Trace (sketsa; bentuk akhir ditetapkan di Phase 3 dan dicatat di ADR)

```ts
type Step = {
  id: string;                          // stabil, mis. "decrypt.greedy.3"
  phase: "keygen" | "encrypt" | "decrypt" | "attack" | "solve";
  state: Readonly<Record<string, unknown>>; // snapshot tak berubah
  highlight?: { indices?: number[]; label?: string };
  math?: { templateKey: string; values: Record<string, bigint | string> };
  noteKey?: string;                    // kunci penjelasan di content/strings
};
type Trace<R> = { steps: Step[]; result: R; stats: { operations: bigint } };
```

`stats.operations` adalah hitungan operasi nyata (bukan animasi) dan dipakai untuk grafik perbandingan biaya (greedy vs brute force).

## 7. Test vector

Satu berkas per modul. Format: `{ "module": "...", "version": 1, "cases": [ { "id", "description", "input", "expected" } ] }`. Semua bilangan sebagai string desimal; bit sebagai string "0"/"1"; galat sebagai kode (lihat `.agents/rules/crypto-correctness.md`). Kasus wajib: contoh dari repo lama dan materi kelompok (lihat Phase 1), kasus tepi, dan kasus galat. Generator: `python -m knapsack_lab.vectors --write|--check`.

## 8. Protokol Web Worker

Pesan masuk: `{type:"start", job, params, budget}` · `{type:"cancel"}`. Pesan keluar: `{type:"progress", done, total}` · `{type:"result", result}` · `{type:"error", code}`. Structured clone mendukung `BigInt` (JSON tidak). Setiap job punya `budget` langkah dan batas waktu; melewatinya menghasilkan galat `INPUT_TOO_LARGE` atau hasil parsial yang diberi label. Batas ukuran ada di `docs/security.md`.

## 9. Strategi pengujian

- Unit (Vitest + pytest): semua fungsi core/Python, kasus tepi, galat.
- Paritas: Vitest membaca `shared/test-vectors`.
- Properti (opsional `fast-check`/`hypothesis`): untuk kunci valid mana pun, `decrypt(encrypt(m)) = m`; kunci setara dari serangan mendekripsi benar.
- Komponen/E2E (Playwright): proyek `mobile-small` 360×640, `mobile` 390×844, `tablet` 768×1024, `desktop` 1280×800. Tiap halaman: tanpa pelanggaran axe serius/kritis, tanpa scroll horizontal, tanpa pelanggaran CSP di konsol.
- Statis: `typecheck`, `lint`, `check:banned`, uji kontras token.

## 10. Spesifikasi CI (`.github/workflows/ci.yml`)

`permissions: contents: read`. Pemicu: `pull_request` dan `push` ke `main` (dilarang `pull_request_target`). Job: (1) `python`: pytest, ruff, `vectors --check`, `pip-audit`; (2) `web`: `npm ci`, typecheck, lint, check:banned, vitest, build; (3) `e2e`: pasang browser Playwright, jalankan test:e2e terhadap `preview`; (4) `audit`: `npm audit --audit-level=high`. Tanpa secret. Versi action dipin ke major dan diperbarui Dependabot; di Phase 9 dipin ke SHA commit.

## 11. Deploy

Cloudflare Pages terhubung ke repo (build `npm run build` di `web/`, output `web/dist`). Header dari `web/public/_headers`. Alternatif: GitHub Pages (tanpa header kustom, CSP via meta; lihat ADR 0003). `site`/`base` di `astro.config.mjs` diatur lewat variabel lingkungan supaya kedua target bekerja.

## 12. Rute

`/` · `/mulai` · `/belajar/[slug]` · `/lab/[slug]` · `/kode/[slug]` · `/analisis` · `/quiz/[slug]` · `/glosarium` · `/referensi` · `/tentang` · `/404`. Rute `/dev/styleguide` hanya ada di mode dev, tidak ikut build produksi.
