"""Tests for knapsack_lab.textcodec."""

import pytest

from knapsack_lab.errors import KnapsackError
from knapsack_lab.merkle_hellman import generate_keys
from knapsack_lab.textcodec import (
    bits_to_text,
    decrypt_text,
    encrypt_text,
    split_blocks,
    text_to_bits,
)


def test_text_bits_round_trip() -> None:
    text = "Halo!"
    bits, byte_len = text_to_bits(text)
    assert byte_len == 5
    assert len(bits) == 40
    assert bits_to_text(bits, byte_len) == text


def test_split_blocks_padding() -> None:
    blocks = split_blocks("1011001", 5)
    assert blocks == ["10110", "01000"]
    assert split_blocks("", 5) == []


def test_encrypt_decrypt_text_utf8() -> None:
    priv, q, r, pub = generate_keys(8, bits=6)
    msg = "Kripto 2026"
    ciphers, byte_len = encrypt_text(msg, pub)
    assert decrypt_text(ciphers, byte_len, priv, q, r) == msg


def test_textcodec_errors() -> None:
    with pytest.raises(KnapsackError) as e1:
        bits_to_text("10201010", 1)
    assert e1.value.code == "INVALID_BITS"

    with pytest.raises(KnapsackError) as e2:
        bits_to_text("1010", 1)
    assert e2.value.code == "LENGTH_MISMATCH"
