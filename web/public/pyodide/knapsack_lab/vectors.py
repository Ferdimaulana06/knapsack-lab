"""Cross-language test vector generator and checker."""

from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

from knapsack_lab import (
    attacks,
    knapsack01,
    knapsack_variants,
    lattice,
    merkle_hellman,
    modmath,
    subset_sum,
    superincreasing,
    textcodec,
)
from knapsack_lab.errors import KnapsackError

VECTORS_DIR = Path(__file__).resolve().parents[2] / "shared" / "test-vectors"


def _s(val: int) -> str:
    return str(val)


def _sl(vals: list[int] | tuple[int, ...]) -> list[str]:
    return [str(v) for v in vals]


def _err(fn, *args) -> dict[str, str]:
    try:
        fn(*args)
    except KnapsackError as exc:
        return {"error": exc.code}
    raise AssertionError("Expected KnapsackError was not raised")


def _build_modmath() -> dict[str, object]:
    cases = [
        {
            "id": "gcd-17-61",
            "description": "gcd(17, 61) = 1",
            "input": {"op": "gcd", "a": "17", "b": "61"},
            "expected": {"value": _s(modmath.gcd(17, 61))},
        },
        {
            "id": "egcd-48-18",
            "description": "egcd(48, 18)",
            "input": {"op": "egcd", "a": "48", "b": "18"},
            "expected": {
                "g": _s(modmath.egcd(48, 18)[0]),
                "x": _s(modmath.egcd(48, 18)[1]),
                "y": _s(modmath.egcd(48, 18)[2]),
            },
        },
        {
            "id": "inv-17-61",
            "description": "17^-1 mod 61 = 18",
            "input": {"op": "mod_inverse", "a": "17", "m": "61"},
            "expected": {"value": _s(modmath.mod_inverse(17, 61))},
        },
        {
            "id": "inv-large-bigint",
            "description": "64-bit+ modular inverse beyond Number.MAX_SAFE_INTEGER",
            "input": {
                "op": "mod_inverse",
                "a": "12345678901234567891",
                "m": "99999999999999999989",
            },
            "expected": {
                "value": _s(modmath.mod_inverse(12345678901234567891, 99999999999999999989))
            },
        },
        {
            "id": "inv-not-coprime",
            "description": "mod_inverse(6, 15) -> R_NOT_COPRIME",
            "input": {"op": "mod_inverse", "a": "6", "m": "15"},
            "expected": _err(modmath.mod_inverse, 6, 15),
        },
    ]
    return {"module": "modmath", "version": 1, "cases": cases}


def _build_superincreasing() -> dict[str, object]:
    b1, steps1 = superincreasing.solve([2, 7, 11, 21], 34)
    b2, steps2 = superincreasing.solve([2, 3, 7, 14, 30], 23)
    cases = [
        {
            "id": "check-valid",
            "description": "[2, 3, 7, 14, 30] is strictly superincreasing",
            "input": {"op": "is_superincreasing", "seq": _sl([2, 3, 7, 14, 30])},
            "expected": {"valid": superincreasing.is_superincreasing([2, 3, 7, 14, 30])},
        },
        {
            "id": "check-not-strict",
            "description": "[2, 3, 5] is not strictly superincreasing",
            "input": {"op": "is_superincreasing", "seq": _sl([2, 3, 5])},
            "expected": {"valid": superincreasing.is_superincreasing([2, 3, 5])},
        },
        {
            "id": "solve-materi-34",
            "description": "a=(2,7,11,21), S=34 -> 1011",
            "input": {"op": "solve", "seq": _sl([2, 7, 11, 21]), "target": "34"},
            "expected": {"bits": b1, "step_count": len(steps1)},
        },
        {
            "id": "solve-demo-23",
            "description": "W=(2,3,7,14,30), S=23 -> 10110",
            "input": {"op": "solve", "seq": _sl([2, 3, 7, 14, 30]), "target": "23"},
            "expected": {"bits": b2, "step_count": len(steps2)},
        },
        {
            "id": "solve-err-not-superincreasing",
            "description": "solve([2,3,5], 5) -> NOT_SUPERINCREASING",
            "input": {"op": "solve", "seq": _sl([2, 3, 5]), "target": "5"},
            "expected": _err(superincreasing.solve, [2, 3, 5], 5),
        },
        {
            "id": "solve-err-invalid-target",
            "description": "solve([2,3,7,14,30], 1) -> INVALID_CIPHERTEXT",
            "input": {"op": "solve", "seq": _sl([2, 3, 7, 14, 30]), "target": "1"},
            "expected": _err(superincreasing.solve, [2, 3, 7, 14, 30], 1),
        },
    ]
    return {"module": "superincreasing", "version": 1, "cases": cases}


def _build_merkle_hellman() -> dict[str, object]:
    w = [2, 3, 7, 14, 30]
    q, r = 61, 17
    pub = merkle_hellman.make_public_key(w, q, r)
    c1 = merkle_hellman.encrypt_block("10110", pub)
    b1, r_inv1, prod1, tr1, _ = merkle_hellman.decrypt_block(c1, w, q, r)
    c2 = merkle_hellman.encrypt_block("01010", pub)
    b2, r_inv2, prod2, tr2, _ = merkle_hellman.decrypt_block(c2, w, q, r)
    cases = [
        {
            "id": "keygen-demo",
            "description": "W=[2,3,7,14,30], q=61, r=17 -> B=[34,51,58,55,22]",
            "input": {"op": "make_public_key", "private_key": _sl(w), "q": _s(q), "r": _s(r)},
            "expected": {"public_key": _sl(pub)},
        },
        {
            "id": "roundtrip-10110",
            "description": "10110 -> C=147 -> 10110",
            "input": {
                "op": "encrypt_decrypt",
                "private_key": _sl(w),
                "q": _s(q),
                "r": _s(r),
                "bits": "10110",
            },
            "expected": {
                "ciphertext": _s(c1),
                "r_inv": _s(r_inv1),
                "product": _s(prod1),
                "transformed": _s(tr1),
                "bits": b1,
            },
        },
        {
            "id": "roundtrip-01010",
            "description": "01010 -> C=106 -> 01010",
            "input": {
                "op": "encrypt_decrypt",
                "private_key": _sl(w),
                "q": _s(q),
                "r": _s(r),
                "bits": "01010",
            },
            "expected": {
                "ciphertext": _s(c2),
                "r_inv": _s(r_inv2),
                "product": _s(prod2),
                "transformed": _s(tr2),
                "bits": b2,
            },
        },
        {
            "id": "err-q-too-small",
            "description": "q <= sum(W) -> Q_TOO_SMALL",
            "input": {"op": "make_public_key", "private_key": _sl(w), "q": "56", "r": "17"},
            "expected": _err(merkle_hellman.make_public_key, w, 56, 17),
        },
        {
            "id": "err-r-not-coprime",
            "description": "gcd(15, 60) != 1 -> R_NOT_COPRIME",
            "input": {"op": "make_public_key", "private_key": _sl(w), "q": "60", "r": "15"},
            "expected": _err(merkle_hellman.make_public_key, w, 60, 15),
        },
        {
            "id": "err-length-mismatch",
            "description": "encrypt_block('1011', pub) -> LENGTH_MISMATCH",
            "input": {"op": "encrypt_block", "bits": "1011", "public_key": _sl(pub)},
            "expected": _err(merkle_hellman.encrypt_block, "1011", pub),
        },
        {
            "id": "err-invalid-bits",
            "description": "encrypt_block('10210', pub) -> INVALID_BITS",
            "input": {"op": "encrypt_block", "bits": "10210", "public_key": _sl(pub)},
            "expected": _err(merkle_hellman.encrypt_block, "10210", pub),
        },
        {
            "id": "err-invalid-ciphertext",
            "description": "C=17 -> C'=1 -> INVALID_CIPHERTEXT",
            "input": {
                "op": "decrypt_block",
                "ciphertext": "17",
                "private_key": _sl(w),
                "q": _s(q),
                "r": _s(r),
            },
            "expected": _err(merkle_hellman.decrypt_block, 17, w, q, r),
        },
    ]
    return {"module": "merkle_hellman", "version": 1, "cases": cases}


def _build_textcodec() -> dict[str, object]:
    w = [2, 3, 7, 14, 30]
    q, r = 61, 17
    pub = merkle_hellman.make_public_key(w, q, r)
    bits, byte_len = textcodec.text_to_bits("Hi")
    ciphers, c_byte_len = textcodec.encrypt_text("Hi", pub)
    cases = [
        {
            "id": "utf8-hi",
            "description": "text_to_bits('Hi') and encrypt_text('Hi')",
            "input": {"text": "Hi", "public_key": _sl(pub)},
            "expected": {
                "bits": bits,
                "byte_length": byte_len,
                "blocks": textcodec.split_blocks(bits, len(pub)),
                "ciphertexts": _sl(ciphers),
                "decrypted": textcodec.decrypt_text(ciphers, c_byte_len, w, q, r),
            },
        },
    ]
    return {"module": "textcodec", "version": 1, "cases": cases}


def _build_knapsack01() -> dict[str, object]:
    def pack(items: list[tuple[int, int]], cap: int) -> dict[str, object]:
        bf = knapsack01.brute_force(items, cap)
        dp_res = knapsack01.dp(items, cap)
        return {
            "best_value": _s(int(dp_res["best_value"])),
            "solutions": [list(sol) for sol in dp_res["solutions"]],  # type: ignore[attr-defined]
            "bf_best_value": _s(int(bf["best_value"])),
        }

    cases = [
        {
            "id": "legacy-apples-books-ball",
            "description": "Apel(2,3), Buku(3,5), Bola(4,6), cap=5 -> {Apel, Buku} = 8",
            "input": {"items": [["2", "3"], ["3", "5"], ["4", "6"]], "capacity": "5"},
            "expected": pack([(2, 3), (3, 5), (4, 6)], 5),
        },
        {
            "id": "materi-cargo",
            "description": "Kargo cap=10 -> {B, D} = 90",
            "input": {
                "items": [["5", "10"], ["4", "40"], ["6", "30"], ["3", "50"]],
                "capacity": "10",
            },
            "expected": pack([(5, 10), (4, 40), (6, 30), (3, 50)], 10),
        },
        {
            "id": "materi-smartcard",
            "description": "Smart card cap=7 -> x=(1,1,0), Z=9",
            "input": {"items": [["3", "4"], ["4", "5"], ["5", "6"]], "capacity": "7"},
            "expected": pack([(3, 4), (4, 5), (5, 6)], 7),
        },
    ]
    return {"module": "knapsack01", "version": 1, "cases": cases}


def _build_knapsack_variants() -> dict[str, object]:
    b_res = knapsack_variants.bounded_dp([(3, 5, 2), (4, 6, 2)], 10)
    u_res = knapsack_variants.unbounded_dp([(3, 5), (5, 7)], 10)
    cases = [
        {
            "id": "bounded-materi",
            "description": "Bounded cap=10, (3,5,2),(4,6,2) -> x=(2,1), Z=16",
            "input": {
                "variant": "bounded",
                "items": [["3", "5", "2"], ["4", "6", "2"]],
                "capacity": "10",
            },
            "expected": {"best_value": _s(int(b_res["best_value"])), "solution": b_res["solution"]},
        },
        {
            "id": "unbounded-materi",
            "description": "Unbounded cap=10, (3,5),(5,7) -> x=(3,0), Z=15",
            "input": {"variant": "unbounded", "items": [["3", "5"], ["5", "7"]], "capacity": "10"},
            "expected": {"best_value": _s(int(u_res["best_value"])), "solution": u_res["solution"]},
        },
    ]
    return {"module": "knapsack_variants", "version": 1, "cases": cases}


def _build_subset_sum() -> dict[str, object]:
    res = subset_sum.brute_force([2, 3, 5, 7], 10)
    cases = [
        {
            "id": "legacy-2357-10",
            "description": "[2,3,5,7], target=10 -> {3,7} and {2,3,5}",
            "input": {"numbers": _sl([2, 3, 5, 7]), "target": "10"},
            "expected": {
                "choice_bits": res["choice_bits"],
                "solutions": [_sl(sol) for sol in res["solutions"]],  # type: ignore[attr-defined]
            },
        },
    ]
    return {"module": "subset_sum", "version": 1, "cases": cases}


def _build_attacks() -> dict[str, object]:
    pub = [34, 51, 58, 55, 22]
    eq = attacks.find_equivalent_keys(pub, 2000)
    cases = [
        {
            "id": "bf-mitm-147",
            "description": "Recover 10110 from B=[34,51,58,55,22], C=147",
            "input": {"op": "decrypt", "public_key": _sl(pub), "ciphertext": "147"},
            "expected": {
                "solutions": attacks.brute_force_decrypt(pub, 147)["solutions"],
                "mitm_solutions": attacks.mitm_decrypt(pub, 147)["solutions"],
            },
        },
        {
            "id": "equivalent-keys-2000",
            "description": "find_equivalent_keys(B, 2000) yields 1623 pairs",
            "input": {"op": "find_equivalent_keys", "public_key": _sl(pub), "q_max": "2000"},
            "expected": {
                "count": len(eq),
                "contains_61_17": any(q == 61 and r == 17 for q, r, _ in eq),
            },
        },
    ]
    return {"module": "attacks", "version": 1, "cases": cases}


def _build_lattice() -> dict[str, object]:
    demo_pub = [34, 51, 58, 55, 22]
    demo_res = lattice.lll_subset_sum(demo_pub, 147)

    w16 = [2, 5, 11, 25, 53, 110, 225, 460, 930, 1870, 3750, 7510, 15030, 30070, 60150, 120310]
    pub_low = merkle_hellman.make_public_key(w16, 4294967311, 1234567891)
    bits16 = "1011001010011010"
    cipher_low = merkle_hellman.encrypt_block(bits16, pub_low)
    low_res = lattice.lll_subset_sum(pub_low, cipher_low)

    pub_high = merkle_hellman.make_public_key(w16, 262147, 131071)
    cipher_high = merkle_hellman.encrypt_block(bits16, pub_high)
    high_res = lattice.lll_subset_sum(pub_high, cipher_high)

    cases = [
        {
            "id": "lll-demo",
            "description": "LLL on demo public key [34,51,58,55,22], target 147 -> ['10110']",
            "input": {"public_key": _sl(demo_pub), "target": "147"},
            "expected": {
                "solutions": demo_res["solutions"],
                "operations": _s(int(demo_res["operations"])),
            },
        },
        {
            "id": "lll-16bit-low-density",
            "description": "LLL succeeds on 16-bit low-density Merkle-Hellman (d < 0.65)",
            "input": {"public_key": _sl(pub_low), "target": _s(cipher_low)},
            "expected": {
                "solutions": low_res["solutions"],
                "operations": _s(int(low_res["operations"])),
            },
        },
        {
            "id": "lll-16bit-high-density-fail",
            "description": "LLL fails on 16-bit higher-density Merkle-Hellman (d > 0.65)",
            "input": {"public_key": _sl(pub_high), "target": _s(cipher_high)},
            "expected": {
                "solutions": high_res["solutions"],
                "operations": _s(int(high_res["operations"])),
            },
        },
    ]
    return {"module": "lattice", "version": 1, "cases": cases}


def generate_all() -> dict[str, str]:
    """Return mapping of filename -> serialized JSON content for all vector modules."""
    builders = {
        "modmath.json": _build_modmath,
        "superincreasing.json": _build_superincreasing,
        "merkle_hellman.json": _build_merkle_hellman,
        "textcodec.json": _build_textcodec,
        "knapsack01.json": _build_knapsack01,
        "knapsack_variants.json": _build_knapsack_variants,
        "subset_sum.json": _build_subset_sum,
        "attacks.json": _build_attacks,
        "lattice.json": _build_lattice,
    }
    return {name: json.dumps(fn(), indent=2) + "\n" for name, fn in builders.items()}


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="Generate or verify shared test vectors.")
    group = parser.add_mutually_exclusive_group(required=True)
    group.add_argument("--write", action="store_true", help="Write vector JSON files.")
    group.add_argument("--check", action="store_true", help="Check vector JSON files for drift.")
    args = parser.parse_args(argv)

    VECTORS_DIR.mkdir(parents=True, exist_ok=True)
    expected_files = generate_all()

    if args.write:
        for name, content in expected_files.items():
            (VECTORS_DIR / name).write_text(content, encoding="utf-8")
        return 0

    mismatches: list[str] = []
    for name, content in expected_files.items():
        target = VECTORS_DIR / name
        if not target.exists():
            mismatches.append(f"Missing: {name}")
        elif target.read_text(encoding="utf-8") != content:
            mismatches.append(f"Differs: {name}")

    if mismatches:
        for msg in mismatches:
            sys.stderr.write(msg + "\n")
        return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
