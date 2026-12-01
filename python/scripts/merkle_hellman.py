"""Demo CLI for Merkle-Hellman Cryptosystem using knapsack_lab."""

from __future__ import annotations

import sys

from knapsack_lab.errors import KnapsackError
from knapsack_lab.merkle_hellman import decrypt_block, encrypt_block, make_public_key


def main() -> None:
    private_key = [2, 3, 7, 14, 30]
    q = 61
    r = 17

    print("=" * 60)
    print("       MERKLE-HELLMAN KNAPSACK CRYPTOSYSTEM")
    print("=" * 60)

    public_key = make_public_key(private_key, q, r)

    print("\n[1] PEMBENTUKAN KUNCI")
    print("-" * 60)
    print("[DEMO] Private Key :", private_key)
    print("[DEMO] Modulus (q) :", q)
    print("[DEMO] Pengali (r) :", r)
    print("Public Key         :", public_key)

    print("\n[2] INPUT PESAN")
    print("-" * 60)
    if len(sys.argv) > 1:
        message = sys.argv[1].strip()
    else:
        message = input("Masukkan pesan biner 5-bit (contoh 10110): ").strip()

    try:
        print("\n[3] PROSES ENKRIPSI")
        print("-" * 60)
        ciphertext = encrypt_block(message, public_key)
        print("Pesan asli  :", message)
        print("Public Key  :", public_key)
        for i, bit in enumerate(message):
            action = f"Ambil {public_key[i]}" if bit == "1" else f"Lewati {public_key[i]}"
            print(f"Posisi {i + 1}: Bit {bit} -> {action}")
        print("\nCiphertext  :", ciphertext)

        print("\n[4] PROSES DEKRIPSI")
        print("-" * 60)
        decrypted, inverse, product, transformed, _ = decrypt_block(
            ciphertext, private_key, q, r
        )
        print("Ciphertext       :", ciphertext)
        print("Invers modular   :", inverse)
        print("Hasil perkalian  :", product)
        print("Hasil modulo     :", transformed)
        print("Pesan hasil      :", decrypted)

        print("\n[5] VERIFIKASI")
        print("-" * 60)
        if message == decrypted:
            print("Berhasil! Pesan asli berhasil dikembalikan.")
        else:
            print("Pesan tidak cocok!")
    except KnapsackError as error:
        print("\nTerjadi kesalahan:", error.message)

    print("\n" + "=" * 60)
    print("              PROGRAM SELESAI")
    print("=" * 60)


if __name__ == "__main__":
    main()
