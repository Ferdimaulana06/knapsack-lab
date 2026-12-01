"""Tests for knapsack_lab.superincreasing."""

import pytest

from knapsack_lab.errors import KnapsackError
from knapsack_lab.superincreasing import generate, is_superincreasing, solve


def test_is_superincreasing() -> None:
    assert is_superincreasing([2, 3, 7, 14, 30]) is True
    assert is_superincreasing([2, 7, 11, 21]) is True
    assert is_superincreasing([1]) is True
    assert is_superincreasing([]) is False
    assert is_superincreasing([0, 2]) is False
    assert is_superincreasing([2, 3, 5]) is False  # 5 == 2 + 3, not strictly greater
    assert is_superincreasing([2, 3, 4]) is False


def test_generate_superincreasing() -> None:
    seq = generate(8, bits=6)
    assert len(seq) == 8
    assert is_superincreasing(seq) is True

    with pytest.raises(KnapsackError) as exc_info:
        generate(0, bits=6)
    assert exc_info.value.code == "INPUT_TOO_LARGE"


def test_solve_superincreasing_known() -> None:
    bits, steps = solve([2, 7, 11, 21], 34)
    assert bits == "1011"
    assert len(steps) == 4
    assert steps[0]["index"] == 3
    assert steps[0]["taken"] is True

    bits2, steps2 = solve([2, 3, 7, 14, 30], 23)
    assert bits2 == "10110"
    assert steps2[-1]["remaining_after"] == 0


def test_solve_superincreasing_errors() -> None:
    with pytest.raises(KnapsackError) as exc_info:
        solve([2, 3, 5], 5)
    assert exc_info.value.code == "NOT_SUPERINCREASING"

    with pytest.raises(KnapsackError) as exc_info2:
        solve([2, 3, 7, 14, 30], 1)
    assert exc_info2.value.code == "INVALID_CIPHERTEXT"
