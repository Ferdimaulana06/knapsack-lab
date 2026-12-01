"""Bounded and Unbounded Knapsack dynamic programming solvers."""

from __future__ import annotations

from collections.abc import Sequence

from knapsack_lab.errors import KnapsackError


def bounded_dp(items: Sequence[tuple[int, int, int]], capacity: int) -> dict[str, object]:
    """Solve Bounded Knapsack where each item is (weight, value, bound)."""
    if capacity < 0:
        raise KnapsackError("INPUT_TOO_LARGE", "Capacity cannot be negative.")
    for w, v, b in items:
        if w < 0 or v < 0 or b < 0:
            raise KnapsackError("INPUT_TOO_LARGE", "Weights, values, and bounds must be >= 0.")

    n = len(items)
    table = [[0] * (capacity + 1) for _ in range(n + 1)]
    choice = [[0] * (capacity + 1) for _ in range(n + 1)]
    operations = 0

    for i in range(1, n + 1):
        w, v, b = items[i - 1]
        for cap in range(capacity + 1):
            best = table[i - 1][cap]
            best_k = 0
            max_k = b if w == 0 else min(b, cap // w)
            for k in range(max_k + 1):
                operations += 1
                cand = table[i - 1][cap - k * w] + k * v
                if cand > best:
                    best = cand
                    best_k = k
            table[i][cap] = best
            choice[i][cap] = best_k

    counts = [0] * n
    rem = capacity
    for i in range(n, 0, -1):
        k = choice[i][rem]
        counts[i - 1] = k
        rem -= k * items[i - 1][0]

    return {"best_value": table[n][capacity], "solution": counts, "operations": operations}


def unbounded_dp(items: Sequence[tuple[int, int]], capacity: int) -> dict[str, object]:
    """Solve Unbounded Knapsack where each item (weight, value) can be taken arbitrarily."""
    if capacity < 0:
        raise KnapsackError("INPUT_TOO_LARGE", "Capacity cannot be negative.")
    for w, v in items:
        if w <= 0 or v < 0:
            raise KnapsackError("INPUT_TOO_LARGE", "Weights must be > 0 and values >= 0.")

    n = len(items)
    dp_val = [0] * (capacity + 1)
    parent = [-1] * (capacity + 1)
    operations = 0

    for cap in range(1, capacity + 1):
        for i, (w, v) in enumerate(items):
            operations += 1
            if w <= cap and dp_val[cap - w] + v > dp_val[cap]:
                dp_val[cap] = dp_val[cap - w] + v
                parent[cap] = i

    counts = [0] * n
    rem = capacity
    while rem > 0 and parent[rem] != -1:
        idx = parent[rem]
        counts[idx] += 1
        rem -= items[idx][0]

    return {"best_value": dp_val[capacity], "solution": counts, "operations": operations}
