"""0/1 Knapsack solvers: brute force, dynamic programming, and ratio greedy heuristic."""

from __future__ import annotations

from collections.abc import Sequence
from itertools import product

from knapsack_lab.errors import KnapsackError


def _validate_items(items: Sequence[tuple[int, int]], capacity: int) -> None:
    if capacity < 0:
        raise KnapsackError("INPUT_TOO_LARGE", "Capacity cannot be negative.")
    for weight, value in items:
        if weight < 0 or value < 0:
            raise KnapsackError("INPUT_TOO_LARGE", "Weights and values must be non-negative.")


def brute_force(items: Sequence[tuple[int, int]], capacity: int) -> dict[str, object]:
    """Solve 0/1 Knapsack by checking all 2^n subsets; returns all optimal solutions."""
    _validate_items(items, capacity)
    best_value = 0
    solutions: list[tuple[int, ...]] = []
    operations = 0

    for choices in product((0, 1), repeat=len(items)):
        operations += 1
        total_w = sum(w for (w, _), c in zip(items, choices, strict=True) if c == 1)
        if total_w > capacity:
            continue
        total_v = sum(v for (_, v), c in zip(items, choices, strict=True) if c == 1)
        if total_v > best_value:
            best_value = total_v
            solutions = [choices]
        elif total_v == best_value:
            solutions.append(choices)

    return {"best_value": best_value, "solutions": solutions, "operations": operations}


def dp(items: Sequence[tuple[int, int]], capacity: int) -> dict[str, object]:
    """Solve 0/1 Knapsack via dynamic programming and backtrack all optimal solutions."""
    _validate_items(items, capacity)
    n = len(items)
    table = [[0] * (capacity + 1) for _ in range(n + 1)]
    operations = 0

    for i in range(1, n + 1):
        w, v = items[i - 1]
        for cap in range(capacity + 1):
            operations += 1
            best = table[i - 1][cap]
            if w <= cap:
                cand = table[i - 1][cap - w] + v
                if cand > best:
                    best = cand
            table[i][cap] = best

    best_value = table[n][capacity]
    solutions: list[tuple[int, ...]] = []

    def backtrack(idx: int, cap: int, current: list[int]) -> None:
        if idx == 0:
            solutions.append(tuple(reversed(current)))
            return
        w, v = items[idx - 1]
        if table[idx][cap] == table[idx - 1][cap]:
            current.append(0)
            backtrack(idx - 1, cap, current)
            current.pop()
        if w <= cap and table[idx][cap] == table[idx - 1][cap - w] + v:
            current.append(1)
            backtrack(idx - 1, cap - w, current)
            current.pop()

    backtrack(n, capacity, [])
    solutions.sort()
    return {"best_value": best_value, "solutions": solutions, "operations": operations}


def greedy_by_ratio(items: Sequence[tuple[int, int]], capacity: int) -> dict[str, object]:
    """Heuristic 0/1 Knapsack greedy by value/weight ratio (not guaranteed optimal)."""
    _validate_items(items, capacity)
    n = len(items)
    order = sorted(
        range(n),
        key=lambda i: (float("inf") if items[i][0] == 0 else items[i][1] / items[i][0], -i),
        reverse=True,
    )
    chosen = [0] * n
    rem = capacity
    total_v = 0
    operations = n

    for i in order:
        operations += 1
        w, v = items[i]
        if w <= rem:
            chosen[i] = 1
            rem -= w
            total_v += v

    return {
        "best_value": total_v,
        "solutions": [tuple(chosen)],
        "operations": operations,
        "heuristic": True,
    }
