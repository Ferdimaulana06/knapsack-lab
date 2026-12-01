"""Tests for knapsack_lab.attacks."""

import pytest

from knapsack_lab.attacks import (
    brute_force_decrypt,
    density,
    find_equivalent_keys,
    mitm_decrypt,
)
from knapsack_lab.errors import KnapsackError
from knapsack_lab.merkle_hellman import decrypt_block, encrypt_block

B_DEMO = [34, 51, 58, 55, 22]


def test_brute_force_and_mitm_decrypt() -> None:
    res_bf = brute_force_decrypt(B_DEMO, 147)
    res_mitm = mitm_decrypt(B_DEMO, 147)
    assert res_bf["solutions"] == ["10110"]
    assert res_mitm["solutions"] == ["10110"]

    with pytest.raises(KnapsackError) as exc_info:
        brute_force_decrypt([1] * 25, 1)
    assert exc_info.value.code == "INPUT_TOO_LARGE"


def test_find_equivalent_keys_demo() -> None:
    eq_keys = find_equivalent_keys(B_DEMO, 2000)
    assert len(eq_keys) == 1623
    assert any(q == 61 and r == 17 and w == [2, 3, 7, 14, 30] for q, r, w in eq_keys)

    # Every equivalent key must decrypt all 32 5-bit messages correctly
    # (note: w_prime may be permuted relative to B_DEMO; sorted(w_prime) is superincreasing)
    for q_p, r_p, w_p in eq_keys[:20]:
        # Sort w_p with original index to map greedy bits back
        order = sorted(range(len(w_p)), key=lambda idx: w_p[idx])
        w_sorted = [w_p[idx] for idx in order]
        for val in range(32):
            msg = format(val, "05b")
            c = encrypt_block(msg, B_DEMO)
            bits_sorted, _, _, _, _ = decrypt_block(c, w_sorted, q_p, r_p)
            recovered = ["0"] * len(w_p)
            for pos, orig_idx in enumerate(order):
                recovered[orig_idx] = bits_sorted[pos]
            assert "".join(recovered) == msg


def test_density() -> None:
    d = density(B_DEMO)
    assert 0.8 < d < 0.9
