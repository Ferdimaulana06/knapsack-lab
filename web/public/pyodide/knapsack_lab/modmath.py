"""Modular arithmetic helpers using Python's arbitrary-precision integers."""

from __future__ import annotations

from knapsack_lab.errors import KnapsackError


def gcd(a: int, b: int) -> int:
    """Return the non-negative greatest common divisor of a and b."""
    x, y = abs(a), abs(b)
    while y != 0:
        x, y = y, x % y
    return x


def egcd(a: int, b: int) -> tuple[int, int, int]:
    """Return (g, x, y) such that a * x + b * y == g == gcd(a, b)."""
    old_r, r = a, b
    old_s, s = 1, 0
    old_t, t = 0, 1
    while r != 0:
        q = old_r // r
        old_r, r = r, old_r - q * r
        old_s, s = s, old_s - q * s
        old_t, t = t, old_t - q * t
    if old_r < 0:
        return -old_r, -old_s, -old_t
    return old_r, old_s, old_t


def mod_inverse(a: int, m: int) -> int:
    """Compute the modular multiplicative inverse of a modulo m."""
    if m <= 1:
        raise KnapsackError("R_OUT_OF_RANGE", "Modulus must be greater than 1.")
    g, x, _ = egcd(a % m, m)
    if g != 1:
        raise KnapsackError("R_NOT_COPRIME", "Value is not coprime to modulus.")
    return x % m
