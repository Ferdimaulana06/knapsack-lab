# Audit Keamanan Rilis (v1.0.0)

Mengacu pada daftar periksa `docs/security.md` §10. Semua pemeriksaan di bawah dijalankan pada branch `phase-9-hardening-release`.

| Cek | Perintah / Cara | Keluaran Ringkas | Status |
|---|---|---|---|
| Header terpasang (lokal `_headers`) | `Get-Content web/dist/_headers` | Semua 6 header §2 ada (`Content-Security-Policy` dengan 3 script hash + 1 style hash, `X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer`, `Permissions-Policy`, `Cross-Origin-Opener-Policy: same-origin`, `Strict-Transport-Security: max-age=31536000`). *Catatan: `curl -sI https://<situs>/` dijalankan pemilik setelah deploy Cloudflare Pages.* | Lulus (lokal); Menunggu deploy produksi |
| CSP bersih | `npm run check:e2e` (Chromium 4 viewport, Firefox, WebKit) | 0 pelanggaran CSP di semua rute | Lulus |
| Tanpa pihak ketiga | `npm run check:e2e` (`smoke.spec.ts` & `release.spec.ts`) | 0 request ke origin eksternal | Lulus |
| Pola terlarang | `npm --prefix web run check:banned` | `check-banned: clean` | Lulus |
| Audit npm | `npm --prefix web audit --audit-level=high` | Exit code 0 (0 high/critical; 4 low severity pada `katex` transitif build-time di `remark-math`/`rehype-katex`, tidak berjalan saat runtime) | Lulus |
| Audit Python | `python/.venv/Scripts/python.exe -m pip_audit` | `No known vulnerabilities found` | Lulus |
| Lockfile & CI | `npm ci` di CI; `.github/workflows/ci.yml` | Semua GitHub Actions dipin ke SHA commit (`checkout`, `setup-python`, `setup-node`, `upload-artifact`, `download-artifact`), `permissions: contents: read` per job, tanpa `pull_request_target`, tanpa secret | Lulus |
| Axe (aksesibilitas) | `npm run check:e2e` (`@axe-core/playwright`) | 0 pelanggaran serius/kritis di seluruh rute | Lulus |
| Offline | `npm run bundle:offline` + `release.spec.ts` (blokir origin selain `127.0.0.1`/`localhost`) | Semua halaman dan simulator berjalan; `web/knapsack-lab-offline.zip` terbentuk | Lulus |
| Secret | `git grep -n -E "(AKIA...\|ghp_...\|BEGIN ... PRIVATE KEY\|pull_request_target\|secrets\.)"` | 0 temuan secret atau `pull_request_target` (hanya referensi modul `secrets` stdlib Python) | Lulus |
