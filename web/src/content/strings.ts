import type { ErrorCode } from "../core/errors";

export const ERROR_MESSAGES: Record<ErrorCode, string> = {
  NOT_SUPERINCREASING:
    "Deret bukan superincreasing ketat: setiap elemen harus lebih besar daripada jumlah seluruh elemen sebelumnya.",
  Q_TOO_SMALL: "Modulus q harus lebih besar daripada jumlah seluruh elemen kunci privat.",
  R_NOT_COPRIME: "Pengali r harus relatif prima terhadap q (gcd(r, q) = 1).",
  R_OUT_OF_RANGE: "Pengali r harus memenuhi 0 < r < q.",
  INVALID_BITS: "Pesan biner hanya boleh berisi karakter '0' dan '1'.",
  LENGTH_MISMATCH: "Panjang bit pesan harus sama dengan jumlah elemen kunci.",
  INVALID_CIPHERTEXT: "Target atau ciphertext tidak dapat dibentuk oleh deret ini.",
  INPUT_TOO_LARGE: "Masukan melebihi batas ukuran atau anggaran langkah yang diizinkan.",
};

export function formatKnapsackError(code: ErrorCode, fallback?: string): string {
  return ERROR_MESSAGES[code] ?? fallback ?? "Terjadi kesalahan masukan.";
}
