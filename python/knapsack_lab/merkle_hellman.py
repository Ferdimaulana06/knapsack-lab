"""Merkle-Hellman knapsack cryptosystem primitives."""

from __future__ import annotations

import secrets
from collections.abc import Sequence

from knapsack_lab import superincreasing
from knapsack_lab.errors import KnapsackError
from knapsack_lab.modmath import gcd, mod_inverse


def validate_key(private_key: Sequence[int], q: int, r: int) -> None:
    """Validate Merkle-Hellman private key parameters (W, q, r)."""
    if not superincreasing.is_superincreasing(private_key):
        raise KnapsackError(
            "NOT_SUPERINCREASING", "Private key must be strictly superincreasing."
        )
    if q <= sum(private_key):
        raise KnapsackError("Q_TOO_SMALL", "Modulus q must be greater than sum(private_key).")
    if not (0 < r < q):
        raise KnapsackError("R_OUT_OF_RANGE", "Multiplier r must satisfy 0 < r < q.")
    if gcd(r, q) != 1:
        raise KnapsackError("R_NOT_COPRIME", "Multiplier r must be coprime to q.")


def make_public_key(private_key: Sequence[int], q: int, r: int) -> list[int]:
    """Derive the public key B from (W, q, r) via b_i = (r * w_i) mod q."""
    validate_key(private_key, q, r)
    return [(r * w) % q for w in private_key]


def generate_keys(n: int, bits: int = 8) -> tuple[list[int], int, int, list[int]]:
    """Generate random Merkle-Hellman keypair (private_key, q, r, public_key)."""
    private_key = superincreasing.generate(n, bits)
    total = sum(private_key)
    q = total + secrets.randbelow(total) + 1
    while True:
        r = secrets.randbelow(q - 1) + 1
        if gcd(r, q) == 1:
            break
    public_key = make_public_key(private_key, q, r)
    return private_key, q, r, public_key


def encrypt_block(bits: str, public_key: Sequence[int]) -> int:
    """Encrypt a binary block of length len(public_key)."""
    if len(bits) != len(public_key):
        raise KnapsackError(
            "LENGTH_MISMATCH",
            f"Message length {len(bits)} does not match key length {len(public_key)}.",
        )
    if any(ch not in ("0", "1") for ch in bits):
        raise KnapsackError("INVALID_BITS", "Message must contain only '0' and '1'.")
    return sum(b for bit, b in zip(bits, public_key, strict=True) if bit == "1")


def decrypt_block(
    ciphertext: int, private_key: Sequence[int], q: int, r: int
) -> tuple[str, int, int, int, list[dict[str, int | bool]]]:
    """Decrypt a ciphertext integer using (private_key, q, r)."""
    validate_key(private_key, q, r)
    if ciphertext < 0:
        raise KnapsackError("INVALID_CIPHERTEXT", "Ciphertext cannot be negative.")
    r_inv = mod_inverse(r, q)
    product = ciphertext * r_inv
    transformed = product % q
    bits, steps = superincreasing.solve(private_key, transformed)
    return bits, r_inv, product, transformed, steps
