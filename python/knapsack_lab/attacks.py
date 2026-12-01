"""Cryptanalytic attacks on basic Merkle-Hellman (educational scale)."""

from __future__ import annotations

import math
from collections.abc import Sequence

from knapsack_lab import subset_sum, superincreasing
from knapsack_lab.errors import KnapsackError
from knapsack_lab.modmath import gcd, mod_inverse


def brute_force_decrypt(
    public_key: Sequence[int], ciphertext: int, max_n: int = 24
) -> dict[str, object]:
    """Recover plaintext bitstrings by brute forcing Subset Sum on public_key."""
    if len(public_key) > max_n:
        raise KnapsackError(
            "INPUT_TOO_LARGE",
            f"Public key length {len(public_key)} exceeds brute-force limit {max_n}.",
        )
    res = subset_sum.brute_force(public_key, ciphertext)
    return {"solutions": res["choice_bits"], "operations": res["operations"]}


def mitm_decrypt(
    public_key: Sequence[int], ciphertext: int, max_n: int = 36
) -> dict[str, object]:
    """Recover plaintext bitstrings using Meet-in-the-Middle."""
    if len(public_key) > max_n:
        raise KnapsackError(
            "INPUT_TOO_LARGE",
            f"Public key length {len(public_key)} exceeds MITM limit {max_n}.",
        )
    res = subset_sum.meet_in_the_middle(public_key, ciphertext)
    return {"solutions": res["choice_bits"], "operations": res["operations"]}


def find_equivalent_keys(
    public_key: Sequence[int], q_max: int
) -> list[tuple[int, int, list[int]]]:
    """Find all (q', r', w') with max(B) < q' < q_max and sorted(w') superincreasing."""
    if not public_key:
        return []
    start_q = max(public_key) + 1
    results: list[tuple[int, int, list[int]]] = []

    for q_prime in range(start_q, q_max):
        for r_prime in range(1, q_prime):
            if gcd(r_prime, q_prime) != 1:
                continue
            r_inv = mod_inverse(r_prime, q_prime)
            w_prime = [(r_inv * b) % q_prime for b in public_key]
            if sum(w_prime) < q_prime and superincreasing.is_superincreasing(sorted(w_prime)):
                results.append((q_prime, r_prime, w_prime))

    return results


def density(public_key: Sequence[int]) -> float:
    """Compute Lagarias-Odlyzko knapsack density: n / log2(max(B))."""
    if not public_key:
        raise KnapsackError("INPUT_TOO_LARGE", "Public key cannot be empty.")
    max_b = max(public_key)
    if max_b <= 1:
        raise KnapsackError("INPUT_TOO_LARGE", "max(public_key) must be > 1 for density.")
    return len(public_key) / math.log2(max_b)
