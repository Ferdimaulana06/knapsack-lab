"""Tests for knapsack_lab.merkle_hellman."""

import pytest

from knapsack_lab.errors import KnapsackError
from knapsack_lab.merkle_hellman import (
    decrypt_block,
    encrypt_block,
    generate_keys,
    make_public_key,
    validate_key,
)

W_DEMO = [2, 3, 7, 14, 30]
Q_DEMO = 61
R_DEMO = 17
B_DEMO = [34, 51, 58, 55, 22]


def test_make_public_key_demo() -> None:
    assert make_public_key(W_DEMO, Q_DEMO, R_DEMO) == B_DEMO


def test_encrypt_decrypt_demo() -> None:
    c1 = encrypt_block("10110", B_DEMO)
    assert c1 == 147
    bits1, r_inv, product, transformed, steps = decrypt_block(c1, W_DEMO, Q_DEMO, R_DEMO)
    assert bits1 == "10110"
    assert r_inv == 18
    assert product == 2646
    assert transformed == 23
    assert len(steps) == 5

    c2 = encrypt_block("01010", B_DEMO)
    assert c2 == 106
    bits2, r_inv2, product2, transformed2, _ = decrypt_block(c2, W_DEMO, Q_DEMO, R_DEMO)
    assert bits2 == "01010"
    assert r_inv2 == 18
    assert product2 == 1908
    assert transformed2 == 17


def test_round_trip_all_5bit_messages() -> None:
    for val in range(32):
        msg = format(val, "05b")
        c = encrypt_block(msg, B_DEMO)
        recovered, _, _, _, _ = decrypt_block(c, W_DEMO, Q_DEMO, R_DEMO)
        assert recovered == msg


def test_generate_keys_round_trip() -> None:
    priv, q, r, pub = generate_keys(6, bits=6)
    validate_key(priv, q, r)
    assert len(pub) == 6
    c = encrypt_block("101010", pub)
    recovered, _, _, _, _ = decrypt_block(c, priv, q, r)
    assert recovered == "101010"


def test_merkle_hellman_errors() -> None:
    with pytest.raises(KnapsackError) as e1:
        make_public_key([2, 3, 5], 61, 17)
    assert e1.value.code == "NOT_SUPERINCREASING"

    with pytest.raises(KnapsackError) as e2:
        make_public_key(W_DEMO, 56, 17)
    assert e2.value.code == "Q_TOO_SMALL"

    with pytest.raises(KnapsackError) as e3:
        make_public_key(W_DEMO, 60, 15)
    assert e3.value.code == "R_NOT_COPRIME"

    with pytest.raises(KnapsackError) as e4:
        make_public_key(W_DEMO, 61, 0)
    assert e4.value.code == "R_OUT_OF_RANGE"

    with pytest.raises(KnapsackError) as e5:
        encrypt_block("1011", B_DEMO)
    assert e5.value.code == "LENGTH_MISMATCH"

    with pytest.raises(KnapsackError) as e6:
        encrypt_block("10210", B_DEMO)
    assert e6.value.code == "INVALID_BITS"

    with pytest.raises(KnapsackError) as e7:
        decrypt_block(17, W_DEMO, Q_DEMO, R_DEMO)
    assert e7.value.code == "INVALID_CIPHERTEXT"
