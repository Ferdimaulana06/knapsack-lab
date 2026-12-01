import { KnapsackError } from "../core/errors";
import { LIMITS } from "../core/limits";
import { encryptBlock, makePublicKey } from "../core/merkle-hellman";
import { gcd } from "../core/modmath";

export type CtfMethod = "bruteForce" | "mitm" | "latticeRequired";

export interface CtfChallenge {
  id: string;
  label: string;
  n: number;
  publicKey: bigint[];
  ciphertext: bigint;
}

export function parseCtfPublicKey(raw: string): bigint[] {
  const tokens = raw
    .split(/[\s,;]+/)
    .map((t) => t.trim())
    .filter((t) => t.length > 0);

  if (tokens.length === 0) {
    throw new KnapsackError("INPUT_TOO_LARGE", "Masukkan minimal satu elemen kunci publik.");
  }
  if (tokens.length > LIMITS.MAX_CTF_ELEMENTS) {
    throw new KnapsackError(
      "INPUT_TOO_LARGE",
      `Jumlah elemen (${tokens.length}) melebihi batas ${LIMITS.MAX_CTF_ELEMENTS}.`,
    );
  }
  return tokens.map((tok) => {
    if (!/^\d+$/.test(tok)) {
      throw new KnapsackError("INVALID_BITS", `Elemen "${tok.slice(0, 20)}" bukan angka valid.`);
    }
    if (tok.length > LIMITS.MAX_CTF_DIGITS) {
      throw new KnapsackError(
        "INPUT_TOO_LARGE",
        `Angka melebihi batas ${LIMITS.MAX_CTF_DIGITS} digit.`,
      );
    }
    return BigInt(tok);
  });
}

export function parseCtfCiphertext(raw: string): bigint {
  const trimmed = raw.trim();
  if (!/^\d+$/.test(trimmed)) {
    throw new KnapsackError("INVALID_CIPHERTEXT", "Ciphertext harus berupa bilangan bulat ≥ 0.");
  }
  if (trimmed.length > LIMITS.MAX_CTF_DIGITS) {
    throw new KnapsackError(
      "INPUT_TOO_LARGE",
      `Ciphertext melebihi batas ${LIMITS.MAX_CTF_DIGITS} digit.`,
    );
  }
  return BigInt(trimmed);
}

export function selectCtfMethod(n: number): CtfMethod {
  if (n <= LIMITS.DEFAULT_BRUTE_FORCE_N) return "bruteForce";
  if (n <= LIMITS.MAX_MITM_N) return "mitm";
  return "latticeRequired";
}

/** Verify a candidate bitstring by re-encrypting with publicKey and comparing to ciphertext. */
export function verifyCandidateByReencryption(
  candidateBits: string,
  publicKey: readonly bigint[],
  ciphertext: bigint,
): boolean {
  if (candidateBits.length !== publicKey.length || /[^01]/.test(candidateBits)) {
    return false;
  }
  return encryptBlock(candidateBits, publicKey).result === ciphertext;
}

/** Deterministic PRNG (LCG) ONLY for reproducible educational CTF challenge instances (not key security). */
function makeSeededChallenge(id: string, label: string, n: number, seed: number): CtfChallenge {
  let state = seed >>> 0;
  const nextRand = (max: number) => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state % max;
  };

  const w: bigint[] = [];
  let sum = 0n;
  for (let i = 0; i < n; i++) {
    const val = sum + BigInt(nextRand(8) + 1);
    w.push(val);
    sum += val;
  }
  const q = sum + BigInt(nextRand(20) + 5);
  let r = BigInt(nextRand(Number(q - 2n)) + 2);
  while (gcd(r, q) !== 1n) {
    r = (r + 1n) % q || 2n;
  }
  const publicKey = makePublicKey(w, q, r).result;

  let secretBits = "";
  for (let i = 0; i < n; i++) {
    secretBits += nextRand(2) === 1 ? "1" : "0";
  }
  if (!secretBits.includes("1")) {
    secretBits = "1" + secretBits.slice(1);
  }
  const ciphertext = encryptBlock(secretBits, publicKey).result;
  return { id, label, n, publicKey, ciphertext };
}

export function getSeededChallenges(): CtfChallenge[] {
  return [
    makeSeededChallenge("chal-6", "Tantangan 1 (n = 6, mudah)", 6, 1001),
    makeSeededChallenge("chal-10", "Tantangan 2 (n = 10, sedang)", 10, 2026),
    makeSeededChallenge("chal-14", "Tantangan 3 (n = 14, menantang)", 14, 7777),
  ];
}
