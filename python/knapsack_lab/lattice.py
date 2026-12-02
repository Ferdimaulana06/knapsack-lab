"""Exact rational LLL lattice reduction and Lagarias-Odlyzko subset-sum attack."""

from __future__ import annotations

import math
from collections.abc import Sequence
from fractions import Fraction

from knapsack_lab.errors import KnapsackError


def _round_fraction(f: Fraction) -> int:
    """Deterministic half-up rounding for exact rational numbers."""
    num, den = f.numerator, f.denominator
    if num >= 0:
        return (2 * num + den) // (2 * den)
    return -((-2 * num + den) // (2 * den))


def _dot_fraction(u: Sequence[Fraction], v: Sequence[Fraction]) -> Fraction:
    return sum((a * b for a, b in zip(u, v, strict=True)), Fraction(0))


def _dot_int_fraction(u: Sequence[int], v: Sequence[Fraction]) -> Fraction:
    return sum((a * b for a, b in zip(u, v, strict=True)), Fraction(0))


def _gram_schmidt(
    basis: Sequence[Sequence[int]],
) -> tuple[list[list[Fraction]], list[list[Fraction]], list[Fraction]]:
    n = len(basis)
    m = len(basis[0]) if n > 0 else 0
    b_star: list[list[Fraction]] = []
    mu: list[list[Fraction]] = [[Fraction(0)] * n for _ in range(n)]
    norm_sq: list[Fraction] = [Fraction(0)] * n

    for i in range(n):
        mu[i][i] = Fraction(1)
        v = [Fraction(x) for x in basis[i]]
        for j in range(i):
            if norm_sq[j] != 0:
                coeff = _dot_int_fraction(basis[i], b_star[j]) / norm_sq[j]
            else:
                coeff = Fraction(0)
            mu[i][j] = coeff
            for col in range(m):
                v[col] -= coeff * b_star[j][col]
        b_star.append(v)
        norm_sq[i] = _dot_fraction(v, v)

    return b_star, mu, norm_sq


def lll_reduce(
    basis: Sequence[Sequence[int]],
    delta: Fraction = Fraction(3, 4),
    max_steps: int = 50_000,
) -> tuple[list[list[int]], int]:
    """Run exact-rational LLL reduction on an integer basis matrix."""
    n = len(basis)
    if n == 0:
        return [], 0
    m = len(basis[0])
    b = [list(row) for row in basis]
    _, mu, norm_sq = _gram_schmidt(b)

    k = 1
    ops = 0
    while k < n:
        for j in range(k - 1, -1, -1):
            q = _round_fraction(mu[k][j])
            if q != 0:
                for col in range(m):
                    b[k][col] -= q * b[j][col]
                for i in range(j + 1):
                    mu[k][i] -= q * mu[j][i]

        ops += 1
        if ops > max_steps:
            raise KnapsackError(
                "INPUT_TOO_LARGE",
                f"LLL exceeded step budget ({max_steps}).",
            )

        mu_km1 = mu[k][k - 1]
        if norm_sq[k] >= (delta - mu_km1 * mu_km1) * norm_sq[k - 1]:
            k += 1
        else:
            b[k], b[k - 1] = b[k - 1], b[k]
            _, mu, norm_sq = _gram_schmidt(b)
            k = max(k - 1, 1)

    return b, ops


def lll_subset_sum(
    public_key: Sequence[int],
    target: int,
    max_n: int = 32,
    max_steps: int = 50_000,
) -> dict[str, object]:
    """Attempt to solve Subset Sum via Lagarias-Odlyzko LLL lattice reduction."""
    n = len(public_key)
    if n == 0 or n > max_n:
        raise KnapsackError(
            "INPUT_TOO_LARGE",
            f"Public key length {n} must be between 1 and {max_n} for LLL.",
        )

    max_b = max(public_key)
    if max_b <= 1:
        raise KnapsackError("INPUT_TOO_LARGE", "max(public_key) must be > 1.")
    dens = n / math.log2(max_b)

    scale = max(1, math.isqrt(n) + 1)
    basis: list[list[int]] = []
    for i in range(n):
        row = [0] * (n + 1)
        row[i] = 1
        row[n] = -scale * public_key[i]
        basis.append(row)
    target_row = [0] * (n + 1)
    target_row[n] = scale * target
    basis.append(target_row)

    reduced, ops = lll_reduce(basis, delta=Fraction(3, 4), max_steps=max_steps)

    solutions: list[str] = []
    for row in reduced:
        if row[n] != 0:
            continue
        prefix = row[:n]
        bits: list[int] | None = None
        if all(v in (0, 1) for v in prefix):
            bits = prefix
        elif all(v in (0, -1) for v in prefix):
            bits = [-v for v in prefix]
        if bits is None:
            continue
        if sum(bit * w for bit, w in zip(bits, public_key, strict=True)) == target:
            bitstr = "".join(str(bit) for bit in bits)
            if bitstr not in solutions:
                solutions.append(bitstr)

    return {
        "solutions": solutions,
        "density": dens,
        "operations": ops,
        "scale": scale,
    }
