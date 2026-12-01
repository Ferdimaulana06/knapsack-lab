import { KnapsackError } from "../core/errors";
import { LIMITS } from "../core/limits";

export interface FeasibleCombo {
  choices: number[];
  weight: bigint;
  value: bigint;
  feasible: boolean;
}

export function parseKnapsack01Items(raw: string): Array<[bigint, bigint]> {
  const lines = raw
    .split(/\r?\n|;/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0);
  if (lines.length === 0) {
    throw new KnapsackError("INPUT_TOO_LARGE", "Masukkan minimal satu barang (bobot, nilai).");
  }
  if (lines.length > LIMITS.MAX_DP_N) {
    throw new KnapsackError("INPUT_TOO_LARGE", `Maksimal ${LIMITS.MAX_DP_N} barang.`);
  }
  return lines.map((line) => {
    const parts = line.split(",").map((p) => p.trim());
    if (parts.length !== 2 || !/^\d+$/.test(parts[0]!) || !/^\d+$/.test(parts[1]!)) {
      throw new KnapsackError("INVALID_BITS", `Format baris "${line}" harus "bobot, nilai".`);
    }
    return [BigInt(parts[0]!), BigInt(parts[1]!)];
  });
}

export function parseBoundedItems(raw: string): Array<[bigint, bigint, bigint]> {
  const lines = raw
    .split(/\r?\n|;/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0);
  if (lines.length === 0) {
    throw new KnapsackError(
      "INPUT_TOO_LARGE",
      "Masukkan minimal satu barang (bobot, nilai, stok).",
    );
  }
  return lines.map((line) => {
    const parts = line.split(",").map((p) => p.trim());
    if (
      parts.length !== 3 ||
      !/^\d+$/.test(parts[0]!) ||
      !/^\d+$/.test(parts[1]!) ||
      !/^\d+$/.test(parts[2]!)
    ) {
      throw new KnapsackError("INVALID_BITS", `Format baris "${line}" harus "bobot, nilai, stok".`);
    }
    return [BigInt(parts[0]!), BigInt(parts[1]!), BigInt(parts[2]!)];
  });
}

/** List all 2^n combinations for small n (<= 6) so students see every feasible and infeasible choice. */
export function listAllCombinations(
  items: readonly (readonly [bigint, bigint])[],
  capacity: bigint,
): FeasibleCombo[] {
  const n = items.length;
  if (n > 6) return [];
  const total = 1 << n;
  const out: FeasibleCombo[] = [];
  for (let mask = 0; mask < total; mask++) {
    const choices: number[] = [];
    let weight = 0n;
    let value = 0n;
    for (let i = 0; i < n; i++) {
      const bit = (mask >> (n - 1 - i)) & 1;
      choices.push(bit);
      if (bit === 1) {
        weight += items[i]![0];
        value += items[i]![1];
      }
    }
    out.push({ choices, weight, value, feasible: weight <= capacity });
  }
  return out;
}
