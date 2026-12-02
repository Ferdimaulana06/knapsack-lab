"""UTF-8 text <-> binary block codec for Merkle-Hellman."""

from __future__ import annotations

from collections.abc import Sequence

from knapsack_lab.errors import KnapsackError
from knapsack_lab.merkle_hellman import decrypt_block, encrypt_block


def _validate_bits(bits: str) -> None:
    if any(ch not in ("0", "1") for ch in bits):
        raise KnapsackError("INVALID_BITS", "Bit string must contain only '0' and '1'.")


def text_to_bits(text: str) -> tuple[str, int]:
    """Encode UTF-8 text to a bit string (MSB first per byte) and return (bits, byte_length)."""
    raw = text.encode("utf-8")
    bits = "".join(f"{byte:08b}" for byte in raw)
    return bits, len(raw)


def bits_to_text(bits: str, byte_length: int) -> str:
    """Decode a bit string back to UTF-8 text using the original byte_length."""
    _validate_bits(bits)
    if byte_length < 0:
        raise KnapsackError("LENGTH_MISMATCH", "byte_length cannot be negative.")
    needed = byte_length * 8
    if len(bits) < needed:
        raise KnapsackError("LENGTH_MISMATCH", "Not enough bits for the given byte_length.")
    trimmed = bits[:needed]
    raw = bytes(int(trimmed[i : i + 8], 2) for i in range(0, needed, 8))
    return raw.decode("utf-8")


def split_blocks(bits: str, block_size: int) -> list[str]:
    """Split bits into fixed-size blocks, right-padding the final block with '0'."""
    _validate_bits(bits)
    if block_size <= 0:
        raise KnapsackError("INPUT_TOO_LARGE", "block_size must be positive.")
    if not bits:
        return []
    blocks: list[str] = []
    for i in range(0, len(bits), block_size):
        chunk = bits[i : i + block_size]
        if len(chunk) < block_size:
            chunk = chunk.ljust(block_size, "0")
        blocks.append(chunk)
    return blocks


def encrypt_text(text: str, public_key: Sequence[int]) -> tuple[list[int], int]:
    """Encrypt UTF-8 text block-by-block, returning (ciphertexts, byte_length)."""
    bits, byte_length = text_to_bits(text)
    blocks = split_blocks(bits, len(public_key))
    ciphertexts = [encrypt_block(block, public_key) for block in blocks]
    return ciphertexts, byte_length


def decrypt_text(
    ciphertexts: Sequence[int],
    byte_length: int,
    private_key: Sequence[int],
    q: int,
    r: int,
) -> str:
    """Decrypt a sequence of block ciphertexts back to UTF-8 text."""
    blocks = [decrypt_block(c, private_key, q, r)[0] for c in ciphertexts]
    return bits_to_text("".join(blocks), byte_length)
