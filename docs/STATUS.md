# Status Proyek

Diperbarui agent di akhir setiap phase.

| Phase | Judul | Status | Catatan |
|---|---|---|---|
| 0 | Bootstrap repo dan tata kelola | selesai | Verifikasi aturan & tinjauan dokumen di `docs/PHASE-0-REVIEW.md` |
| 1 | Paket referensi Python + test vector | selesai | 8 modul + 3 skrip demo + 8 berkas test vector; 1623 kunci setara terverifikasi |
| 2 | Scaffold web, keamanan, CI | selesai | Astro 7.4.13 + CSP hash via `csp-hashes.mjs` + `.npmrc` `ignore-scripts=true` |
| 3 | Core TypeScript (BigInt) + paritas | selesai | 11 modul `web/src/core/` + paritas 100% vector Python + ADR 0005 |
| 4 | Design system dan primitif UI | selesai | 9 komponen di `web/src/components/`, `/dev/styleguide`, tangkapan layar di `docs/design/` (menunggu tinjauan manusia) |
| 5 | Irisan vertikal: bab 04 + simulator | selesai | Bab 04 MDX, `SuperincreasingSolver`, `QuizSection`, `localStorage`, ADR 0006 (menunggu tinjauan manusia) |
| 6 | Simulator: Knapsack, Subset Sum, Merkle–Hellman | selesai | `Knapsack01Lab`, `SubsetSumLab`, `MerkleHellmanStepper`, `TextBlocksLab` + `/lab` + bab 01/03/06 |
| 7 | Attack Lab + CTF Sandbox (Worker) | selesai | `attack.worker.ts`, `AttackLab`, `CtfSandbox`, `/lab/attack`, `/lab/ctf`, bab 07/08 |
| 8 | Konten penuh, Kode, Analisis, Quiz | selesai | Bab 01–08 MDX, `/mulai`, `/kode`, `/analisis`, `/quiz` (8 bank soal), `/glosarium`, `/referensi`, `/tentang`, `check-content.mjs` |
| 9 | Pengerasan dan rilis | selesai | `docs/SECURITY-AUDIT.md`, `docs/PRESENTATION-CHECKLIST.md`, SHA pin CI, `?present=1`, `bundle:offline`, lintas browser Chromium/Firefox/WebKit, Lighthouse mobile lulus, tag `v1.0.0` |
| 10a | Opsional: Serangan lattice (LLL) | selesai | ADR 0007, `lattice.py`, `lattice.ts` (rasional eksak `BigInt`), `lattice.json`, Worker/AttackLab/CtfSandbox (`n ≤ 32`, `maxSteps = 50 000`) |
| 10b | Opsional: Playground Pyodide | selesai | ADR 0008, Pyodide self-hosted di `web/public/pyodide/` (~12.9 MB, tanpa CDN), `/kode/playground`, CSP `'wasm-unsafe-eval'` terbatas hanya pada `/kode/playground*` |

## Keputusan dan angka yang ditetapkan

(Isi oleh agent: batas ukuran final, versi dependency, hasil ukur performa.)
- Web runtime (Phase 2): `astro@7.4.13`, `@astrojs/react@7.1.9`, `@astrojs/mdx@8.1.6`, `@astrojs/markdown-remark@7.3.10`, `react@19.3.1`, `react-dom@19.3.1`, `katex@0.19.1`, `remark-math@6.0.0`, `rehype-katex@7.0.1`.
- Web dev (Phase 2): `typescript@6.0.3`, `vitest@5.1.2`, `@playwright/test@1.65.1`, `@axe-core/playwright@4.14.1`, `@astrojs/check@0.9.12`, `@types/node@26.6.11`, `eslint@9.39.5`, `typescript-eslint@8.74.0`, `eslint-plugin-jsx-a11y@6.10.2`, `prettier@3.10.1`, `prettier-plugin-astro@1.1.2`.
- Keamanan: `.npmrc` memakai `ignore-scripts=true` (build & check berjalan normal). CSP via `web/scripts/csp-hashes.mjs`.
- Performa & batas final (Phase 7): `equivalentKeys` (`q′ < 2000`, 1623 kunci) di Web Worker dengan 4× CPU throttling selesai dalam **2.722 ms** tanpa memblokir main thread. Batas final tetap sesuai `docs/security.md` §3 (`n ≤ 22` default / `24` maks brute force, `n ≤ 36` MITM, `≤ 512` digit, `≤ 128` elemen).
- Lighthouse mobile (Phase 9): `/mulai/` Perf=100, A11y=100, LCP=1.0 s, CLS=0; `/lab/superincreasing/` Perf=100, A11y=98, LCP=1.0 s, CLS=0; `/belajar/04-superincreasing/` Perf=92, A11y=100, LCP=1.4 s, CLS=0.

## TODO-VERIFY terbuka

(Daftar klaim yang belum bersumber.)
