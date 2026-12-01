"""Tests for knapsack_lab.knapsack_variants."""

from knapsack_lab.knapsack_variants import bounded_dp, unbounded_dp


def test_bounded_dp_known() -> None:
    items = [(3, 5, 2), (4, 6, 2)]
    res = bounded_dp(items, 10)
    assert res["best_value"] == 16
    assert res["solution"] == [2, 1]


def test_unbounded_dp_known() -> None:
    items = [(3, 5), (5, 7)]
    res = unbounded_dp(items, 10)
    assert res["best_value"] == 15
    assert res["solution"] == [3, 0]
