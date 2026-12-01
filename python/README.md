# `knapsack_lab` — Paket Referensi Python

Implementasi referensi (stdlib saja) untuk Knapsack Lab dan generator test vector lintas bahasa (`shared/test-vectors/*.json`).

## Instalasi & Pengembangan

Dari folder `python/`:

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -e ".[dev]"
```

## Perintah Kanonik

```powershell
pytest
ruff check .
python -m knapsack_lab.vectors --write
python -m knapsack_lab.vectors --check
pip-audit
```

## Skrip Demo

```powershell
python scripts/knapsack_01.py
python scripts/subset_sum.py
python scripts/merkle_hellman.py 10110
```
