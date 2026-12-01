import { KnapsackError } from "../core/errors";
import { gcd, mod, modInverse } from "../core/modmath";
import { isSuperincreasing } from "../core/superincreasing";

export interface KeyConditionStatus {
  id: "superincreasing" | "q_gt_sum" | "r_range" | "r_coprime";
  label: string;
  ok: boolean;
  detail: string;
}

export function checkKeyConditions(
  w: readonly bigint[],
  q: bigint,
  r: bigint,
): KeyConditionStatus[] {
  let sumW = 0n;
  for (const x of w) sumW += x;

  const isSuper = isSuperincreasing(w);
  const qOk = q > sumW;
  const rRangeOk = r > 0n && r < q;
  const rCoprimeOk = q > 1n && gcd(r, q) === 1n;

  return [
    {
      id: "superincreasing",
      label: "Deret privat W superincreasing ketat",
      ok: isSuper,
      detail: isSuper ? "Memenuhi wᵢ > Σwⱼ" : "Gagal: ada elemen ≤ jumlah elemen sebelumnya",
    },
    {
      id: "q_gt_sum",
      label: "Modulus q > Σwᵢ",
      ok: qOk,
      detail: `q = ${q.toString()}, Σwᵢ = ${sumW.toString()}`,
    },
    {
      id: "r_range",
      label: "Pengali 0 < r < q",
      ok: rRangeOk,
      detail: `r = ${r.toString()}, q = ${q.toString()}`,
    },
    {
      id: "r_coprime",
      label: "gcd(r, q) = 1",
      ok: rCoprimeOk,
      detail: `gcd(${r.toString()}, ${q.toString()}) = ${gcd(r, q).toString()}`,
    },
  ];
}

export interface ExploreCycleResult {
  publicKey: bigint[];
  ciphertext: bigint;
  rInv: bigint;
  product: bigint;
  transformed: bigint;
  recoveredBits: string;
  remaining: bigint;
  exactMatch: boolean;
}

/**
 * Run Merkle-Hellman keygen -> encrypt -> decrypt even when q <= sum(W)
 * (Mode Eksplor lesson: why q > sum(W) is required).
 */
export function runExploreBrokenQDemo(
  w: readonly bigint[],
  q: bigint,
  r: bigint,
  bits: string,
): ExploreCycleResult {
  if (bits.length !== w.length || /[^01]/.test(bits)) {
    throw new KnapsackError("INVALID_BITS", "Pesan harus berupa bit 0/1 sepanjang kunci.");
  }
  if (q <= 1n || gcd(r, q) !== 1n) {
    throw new KnapsackError("R_NOT_COPRIME", "q > 1 dan gcd(r, q) = 1 dibutuhkan agar r⁻¹ ada.");
  }

  const publicKey = w.map((wi) => mod(r * wi, q));
  let ciphertext = 0n;
  for (let i = 0; i < bits.length; i++) {
    if (bits[i] === "1") ciphertext += publicKey[i]!;
  }

  const rInv = modInverse(r, q);
  const product = ciphertext * rInv;
  const transformed = mod(product, q);

  let rem = transformed;
  const out = new Array<string>(w.length).fill("0");
  for (let i = w.length - 1; i >= 0; i--) {
    if (w[i]! <= rem) {
      out[i] = "1";
      rem -= w[i]!;
    }
  }
  const recoveredBits = out.join("");
  return {
    publicKey,
    ciphertext,
    rInv,
    product,
    transformed,
    recoveredBits,
    remaining: rem,
    exactMatch: rem === 0n && recoveredBits === bits,
  };
}
