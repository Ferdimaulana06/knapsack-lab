"""Demo CLI for 0/1 Knapsack using knapsack_lab."""

from __future__ import annotations

from itertools import product

from knapsack_lab.knapsack01 import brute_force


def main() -> None:
    items = [
        {"name": "Apel", "weight": 2, "value": 3},
        {"name": "Buku", "weight": 3, "value": 5},
        {"name": "Bola", "weight": 4, "value": 6},
    ]
    capacity = 5
    pairs = [(item["weight"], item["value"]) for item in items]

    print("=" * 65)
    print("             PROGRAM 0/1 KNAPSACK")
    print("=" * 65)
    print(f"Kapasitas tas: {capacity} kg\n")
    print("Daftar barang:")
    for item in items:
        print(f"- {item['name']}: Berat {item['weight']} kg, Nilai {item['value']} poin")

    print("\n" + "=" * 65)
    print("PEMERIKSAAN SELURUH KOMBINASI")
    print("=" * 65)
    print(f"{'Kode':<8} {'Barang Dipilih':<20} {'Berat':<10} {'Nilai':<10} {'Status'}")
    print("-" * 65)

    for choices in product((0, 1), repeat=len(items)):
        total_w = sum(items[i]["weight"] for i, c in enumerate(choices) if c == 1)
        total_v = sum(items[i]["value"] for i, c in enumerate(choices) if c == 1)
        selected = [str(items[i]["name"]) for i, c in enumerate(choices) if c == 1]
        code = "".join(map(str, choices))
        selected_text = ", ".join(selected) if selected else "-"
        status = "MEMENUHI" if total_w <= capacity else "MELEBIHI"
        print(f"{code:<8} {selected_text:<20} {total_w:<10} {total_v:<10} {status}")

    res = brute_force(pairs, capacity)
    best_choices = res["solutions"][0]  # type: ignore[index]
    best_names = [str(items[i]["name"]) for i, c in enumerate(best_choices) if c == 1]
    best_weight = sum(items[i]["weight"] for i, c in enumerate(best_choices) if c == 1)

    print("\n" + "=" * 65)
    print("HASIL TERBAIK")
    print("=" * 65)
    print("Barang terpilih:", ", ".join(best_names) if best_names else "-")
    print(f"Total berat   : {best_weight} kg")
    print(f"Total nilai   : {res['best_value']} poin")
    print("=" * 65)


if __name__ == "__main__":
    main()
