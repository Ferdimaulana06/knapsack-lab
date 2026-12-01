"""Tests for knapsack_lab.subset_sum."""

import random

from knapsack_lab.subset_sum import brute_force, dp, meet_in_the_middle


def test_subset_sum_legacy() -> None:
    nums = [2, 3, 5, 7]
    res_bf = brute_force(nums, 10)
    res_dp = dp(nums, 10)
    res_mitm = meet_in_the_middle(nums, 10)

    expected_bits = {"0101", "1110"}
    assert set(res_bf["choice_bits"]) == expected_bits
    assert res_dp["found"] is True
    assert set(res_dp["choice_bits"]) == expected_bits
    assert set(res_mitm["choice_bits"]) == expected_bits


def test_subset_sum_no_solution() -> None:
    res = meet_in_the_middle([2, 4, 6], 5)
    assert res["choice_bits"] == []


def test_subset_sum_algorithms_agree_random() -> None:
    rng = random.Random(123)
    for _ in range(25):
        n = rng.randint(1, 8)
        nums = [rng.randint(1, 15) for _ in range(n)]
        target = rng.randint(0, sum(nums))
        bf = set(brute_force(nums, target)["choice_bits"])
        d = set(dp(nums, target)["choice_bits"])
        m = set(meet_in_the_middle(nums, target)["choice_bits"])
        assert bf == d == m
