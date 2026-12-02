import pytest

from knapsack_lab import lattice, merkle_hellman
from knapsack_lab.errors import KnapsackError


def test_lll_solves_demo_merkle_hellman() -> None:
    pub = [34, 51, 58, 55, 22]
    res = lattice.lll_subset_sum(pub, 147)
    assert res["solutions"] == ["10110"]
    assert res["operations"] > 0


def test_lll_solves_larger_low_density_instance() -> None:
    # 16-bit superincreasing with 32-bit modulus => low density (~0.5 < 0.6463)
    w = [2, 5, 11, 25, 53, 110, 225, 460, 930, 1870, 3750, 7510, 15030, 30070, 60150, 120310]
    q = 4294967311
    r = 1234567891
    pub = merkle_hellman.make_public_key(w, q, r)
    bits = "1011001010011010"
    cipher = merkle_hellman.encrypt_block(bits, pub)

    res = lattice.lll_subset_sum(pub, cipher)
    assert res["density"] < 0.65
    assert bits in res["solutions"]


def test_lll_fails_honestly_on_high_density_instance() -> None:
    # Density ~= 0.89 (> 0.6463 LO85 threshold): LLL fails to find the unique solution
    w = [2, 5, 11, 25, 53, 110, 225, 460, 930, 1870, 3750, 7510, 15030, 30070, 60150, 120310]
    q = 262147
    r = 131071
    pub = merkle_hellman.make_public_key(w, q, r)
    bits = "1011001010011010"
    cipher = merkle_hellman.encrypt_block(bits, pub)
    res = lattice.lll_subset_sum(pub, cipher)
    assert res["density"] > 0.65
    assert bits not in res["solutions"]


def test_lll_rejects_oversized_input() -> None:
    with pytest.raises(KnapsackError) as exc:
        lattice.lll_subset_sum([2] * 33, 4)
    assert exc.value.code == "INPUT_TOO_LARGE"
