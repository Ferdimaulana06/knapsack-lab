"""Tests for knapsack_lab.modmath."""

import pytest

from knapsack_lab.errors import KnapsackError
from knapsack_lab.modmath import egcd, gcd, mod_inverse


def test_gcd_basic() -> None:
    assert gcd(17, 61) == 1
    assert gcd(48, 18) == 6
    assert gcd(0, 5) == 5
    assert gcd(-12, 8) == 4


def test_egcd_bezout_identity() -> None:
    for a, b in [(17, 61), (48, 18), (101, 23), (0, 7)]:
        g, x, y = egcd(a, b)
        assert g == gcd(a, b)
        assert a * x + b * y == g


def test_mod_inverse_matches_pow() -> None:
    assert mod_inverse(17, 61) == 18
    for m in [7, 15, 61, 101]:
        for a in range(1, m):
            if gcd(a, m) == 1:
                assert mod_inverse(a, m) == pow(a, -1, m)


def test_mod_inverse_errors() -> None:
    with pytest.raises(KnapsackError) as exc_info:
        mod_inverse(6, 15)
    assert exc_info.value.code == "R_NOT_COPRIME"

    with pytest.raises(KnapsackError) as exc_info_mod:
        mod_inverse(1, 1)
    assert exc_info_mod.value.code == "R_OUT_OF_RANGE"
