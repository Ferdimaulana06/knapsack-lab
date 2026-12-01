"""Shared error types and codes for Knapsack Lab."""

from __future__ import annotations

ERROR_CODES = frozenset(
    {
        "NOT_SUPERINCREASING",
        "Q_TOO_SMALL",
        "R_NOT_COPRIME",
        "R_OUT_OF_RANGE",
        "INVALID_BITS",
        "LENGTH_MISMATCH",
        "INVALID_CIPHERTEXT",
        "INPUT_TOO_LARGE",
    }
)


class KnapsackError(ValueError):
    """Domain error with a cross-language error code."""

    def __init__(self, code: str, message: str) -> None:
        if code not in ERROR_CODES:
            raise ValueError(f"Unknown error code: {code}")
        self.code = code
        self.message = message
        super().__init__(f"[{code}] {message}")
