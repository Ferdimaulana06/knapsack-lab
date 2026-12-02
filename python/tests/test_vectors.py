"""Tests for knapsack_lab.vectors."""

from knapsack_lab.vectors import generate_all, main


def test_vectors_generate_all_modules() -> None:
    files = generate_all()
    assert len(files) == 9
    assert "merkle_hellman.json" in files
    assert "attacks.json" in files


def test_vectors_check_passes() -> None:
    assert main(["--check"]) == 0
