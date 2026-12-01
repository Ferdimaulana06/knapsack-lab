"""Tests for knapsack_lab.knapsack01."""

import random

from knapsack_lab.knapsack01 import brute_force, dp, greedy_by_ratio


def test_knapsack01_legacy_apples_books_ball() -> None:
    items = [(2, 3), (3, 5), (4, 6)]
    res_bf = brute_force(items, 5)
    res_dp = dp(items, 5)
    assert res_bf["best_value"] == 8
    assert res_bf["solutions"] == [(1, 1, 0)]
    assert res_dp["best_value"] == 8
    assert res_dp["solutions"] == [(1, 1, 0)]


def test_knapsack01_cargo_and_smartcard() -> None:
    cargo = [(5, 10), (4, 40), (6, 30), (3, 50)]
    res = dp(cargo, 10)
    assert res["best_value"] == 90
    assert res["solutions"] == [(0, 1, 0, 1)]

    smartcard = [(3, 4), (4, 5), (5, 6)]
    res_sc = brute_force(smartcard, 7)
    assert res_sc["best_value"] == 9
    assert res_sc["solutions"] == [(1, 1, 0)]


def test_greedy_by_ratio_is_heuristic_and_can_fail() -> None:
    # Classic counterexample: capacity=10, (6, 60) ratio 10, (5, 45) ratio 9, (5, 45) ratio 9
    items = [(6, 60), (5, 45), (5, 45)]
    res_g = greedy_by_ratio(items, 10)
    res_dp = dp(items, 10)
    assert res_g["heuristic"] is True
    assert res_g["best_value"] == 60
    assert res_dp["best_value"] == 90


def test_dp_matches_brute_force_random() -> None:
    rng = random.Random(42)
    for _ in range(30):
        n = rng.randint(1, 7)
        items = [(rng.randint(1, 10), rng.randint(1, 20)) for _ in range(n)]
        cap = rng.randint(0, 20)
        res_bf = brute_force(items, cap)
        res_dp = dp(items, cap)
        assert res_dp["best_value"] == res_bf["best_value"]
        assert set(res_dp["solutions"]) == set(res_bf["solutions"])
