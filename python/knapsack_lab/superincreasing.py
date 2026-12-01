"""Superincreasing sequence generation, validation, and greedy solver."""

from __future__ import annotations

import secrets
from collections.abc import Sequence

from knapsack_lab.errors import KnapsackError


def is_superincreasing(seq: Sequence[int]) -> bool:
    """Return True if seq is non-empty, positive, and strictly superincreasing."""
    if not seq:
        return False
    running_sum = 0
    for val in seq:
        if val <= 0 or val <= running_sum:
            return False
        running_sum += val
    return True


def generate(n: int, bits: int = 8) -> list[int]:
    """Generate a random strictly superincreasing sequence of length n."""
    if n <= 0 or bits <= 0:
        raise KnapsackError("INPUT_TOO_LARGE", "n and bits must be positive.")
    seq: list[int] = []
    running_sum = 0
    span = 1 << bits
    for _ in range(n):
        step = secrets.randbelow(span) + 1
        val = running_sum + step
        seq.append(val)
        running_sum += val
    return seq


def solve(seq: Sequence[int], target: int) -> tuple[str, list[dict[str, int | bool]]]:
    """Solve Subset Sum on a superincreasing sequence via greedy from largest to smallest."""
    if not is_superincreasing(seq):
        raise KnapsackError("NOT_SUPERINCREASING", "Sequence is not strictly superincreasing.")
    if target < 0:
        raise KnapsackError("INVALID_CIPHERTEXT", "Target cannot be negative.")

    n = len(seq)
    bits = ["0"] * n
    remaining = target
    steps: list[dict[str, int | bool]] = []

    for i in range(n - 1, -1, -1):
        elem = seq[i]
        rem_before = remaining
        taken = elem <= remaining
        if taken:
            bits[i] = "1"
            remaining -= elem
        steps.append(
            {
                "index": i,
                "element": elem,
                "remaining_before": rem_before,
                "taken": taken,
                "remaining_after": remaining,
            }
        )

    if remaining != 0:
        raise KnapsackError("INVALID_CIPHERTEXT", "Target cannot be formed by this sequence.")

    return "".join(bits), steps
