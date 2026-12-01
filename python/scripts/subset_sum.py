"""Demo CLI for Subset Sum using knapsack_lab."""

from __future__ import annotations

from itertools import product

from knapsack_lab.subset_sum import brute_force


def main() -> None:
    numbers = [2, 3, 5, 7]
    target = 10

    print("=" * 65)
    print("               PROGRAM SUBSET SUM")
    print("=" * 65)
    print(f"Daftar angka : {numbers}")
    print(f"Target       : {target}")
    print("\n" + "=" * 65)
    print("PEMERIKSAAN SELURUH KOMBINASI")
    print("=" * 65)
    print(f"{'Kode':<10}{'Angka Terpilih':<22}{'Jumlah':<12}{'Status'}")
    print("-" * 65)

    for choices in product((0, 1), repeat=len(numbers)):
        selected = [numbers[i] for i, c in enumerate(choices) if c == 1]
        total = sum(selected)
        code = "".join(map(str, choices))
        status = "DITEMUKAN" if total == target else "-"
        print(f"{code:<10}{str(selected):<22}{total:<12}{status}")

    res = brute_force(numbers, target)
    solutions: list[list[int]] = res["solutions"]  # type: ignore[assignment]

    print("\n" + "=" * 65)
    print("HASIL PENCARIAN")
    print("=" * 65)
    if solutions:
        print(f"Jumlah solusi ditemukan: {len(solutions)}")
        for i, sol in enumerate(solutions, start=1):
            print(f"Solusi {i}: {' + '.join(map(str, sol))} = {sum(sol)}")
    else:
        print("Tidak ditemukan kombinasi yang sesuai.")
    print("=" * 65)


if __name__ == "__main__":
    main()
