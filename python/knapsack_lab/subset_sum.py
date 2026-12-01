"""Subset Sum solvers: brute force, dynamic programming, and meet-in-the-middle."""

from __future__ import annotations

from collections import defaultdict
from collections.abc import Sequence
from itertools import product

from knapsack_lab.errors import KnapsackError


def _bits_to_numbers(numbers: Sequence[int], bits: str) -> list[int]:
    return [num for num, ch in zip(numbers, bits, strict=True) if ch == "1"]


def brute_force(numbers: Sequence[int], target: int) -> dict[str, object]:
    """Find all subsets of numbers summing to target by checking all 2^n combinations."""
    solutions: list[list[int]] = []
    choice_bits: list[str] = []
    operations = 0

    for choices in product((0, 1), repeat=len(numbers)):
        operations += 1
        total = sum(num for num, c in zip(numbers, choices, strict=True) if c == 1)
        if total == target:
            bits = "".join(str(c) for c in choices)
            choice_bits.append(bits)
            solutions.append(_bits_to_numbers(numbers, bits))

    return {"solutions": solutions, "choice_bits": choice_bits, "operations": operations}


def dp(numbers: Sequence[int], target: int) -> dict[str, object]:
    """Solve Subset Sum for non-negative integers using dynamic programming."""
    if target < 0 or any(num < 0 for num in numbers):
        raise KnapsackError(
            "INPUT_TOO_LARGE", "DP Subset Sum requires non-negative numbers and target."
        )
    n = len(numbers)
    reachable = [[False] * (target + 1) for _ in range(n + 1)]
    reachable[0][0] = True
    operations = 0

    for i in range(1, n + 1):
        val = numbers[i - 1]
        for s in range(target + 1):
            operations += 1
            can = reachable[i - 1][s]
            if not can and val <= s:
                can = reachable[i - 1][s - val]
            reachable[i][s] = can

    if not reachable[n][target]:
        return {"found": False, "solutions": [], "choice_bits": [], "operations": operations}

    choice_bits: list[str] = []

    def backtrack(idx: int, rem: int, acc: list[str]) -> None:
        if idx == 0:
            choice_bits.append("".join(reversed(acc)))
            return
        val = numbers[idx - 1]
        if reachable[idx - 1][rem]:
            acc.append("0")
            backtrack(idx - 1, rem, acc)
            acc.pop()
        if val <= rem and reachable[idx - 1][rem - val]:
            acc.append("1")
            backtrack(idx - 1, rem - val, acc)
            acc.pop()

    backtrack(n, target, [])
    choice_bits.sort()
    solutions = [_bits_to_numbers(numbers, bits) for bits in choice_bits]
    return {
        "found": True,
        "solutions": solutions,
        "choice_bits": choice_bits,
        "operations": operations,
    }


def meet_in_the_middle(numbers: Sequence[int], target: int) -> dict[str, object]:
    """Find all subsets summing to target using Meet-in-the-Middle in O(2^(n/2))."""
    n = len(numbers)
    mid = n // 2
    left = numbers[:mid]
    right = numbers[mid:]
    operations = 0

    left_map: dict[int, list[str]] = defaultdict(list)
    for choices in product((0, 1), repeat=len(left)):
        operations += 1
        s = sum(num for num, c in zip(left, choices, strict=True) if c == 1)
        left_map[s].append("".join(str(c) for c in choices))

    choice_bits: list[str] = []
    for choices in product((0, 1), repeat=len(right)):
        operations += 1
        s = sum(num for num, c in zip(right, choices, strict=True) if c == 1)
        need = target - s
        if need in left_map:
            r_bits = "".join(str(c) for c in choices)
            for l_bits in left_map[need]:
                choice_bits.append(l_bits + r_bits)

    choice_bits.sort()
    solutions = [_bits_to_numbers(numbers, bits) for bits in choice_bits]
    return {"solutions": solutions, "choice_bits": choice_bits, "operations": operations}
