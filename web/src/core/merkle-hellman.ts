import { KnapsackError } from "./errors";
import { LIMITS } from "./limits";
import { gcd, mod, modInverse } from "./modmath";
import { randomBelow } from "./random";
import * as superincreasing from "./superincreasing";
import type { Step, Trace } from "./trace";

export interface GeneratedKeys {
  privateKey: bigint[];
  q: bigint;
  r: bigint;
  publicKey: bigint[];
}

export interface DecryptBlockResult {
  bits: string;
  rInv: bigint;
  product: bigint;
  transformed: bigint;
}

function sumBigInt(seq: readonly bigint[]): bigint {
  let total = 0n;
  for (const x of seq) {
    total += x;
  }
  return total;
}

/** Validate Merkle-Hellman private key parameters (W, q, r). */
export function validateKey(privateKey: readonly bigint[], q: bigint, r: bigint): void {
  if (!superincreasing.isSuperincreasing(privateKey)) {
    throw new KnapsackError("NOT_SUPERINCREASING", "Private key must be strictly superincreasing.");
  }
  if (q <= sumBigInt(privateKey)) {
    throw new KnapsackError("Q_TOO_SMALL", "Modulus q must be greater than sum(privateKey).");
  }
  if (r <= 0n || r >= q) {
    throw new KnapsackError("R_OUT_OF_RANGE", "Multiplier r must satisfy 0 < r < q.");
  }
  if (gcd(r, q) !== 1n) {
    throw new KnapsackError("R_NOT_COPRIME", "Multiplier r must be coprime to q.");
  }
}

/** Derive public key B from (W, q, r) via b_i = (r * w_i) mod q. */
export function makePublicKey(
  privateKey: readonly bigint[],
  q: bigint,
  r: bigint,
): Trace<bigint[]> {
  validateKey(privateKey, q, r);
  const publicKey: bigint[] = [];
  const steps: Step[] = [];
  let ops = 0n;

  for (let i = 0; i < privateKey.length; i++) {
    ops += 1n;
    const w = privateKey[i]!;
    const prod = r * w;
    const b = mod(prod, q);
    publicKey.push(b);
    steps.push({
      id: `keygen.element.${i}`,
      phase: "keygen",
      state: { index: i, w, r, q, product: prod, b },
      highlight: { indices: [i] },
      math: {
        templateKey: "keygen.mod",
        values: { r, w, q, b },
      },
      noteKey: "merkle.keygen.step",
    });
  }

  return {
    steps,
    result: publicKey,
    stats: { operations: ops },
  };
}

/** Generate random Merkle-Hellman keypair using CSPRNG + rejection sampling. */
export function generateKeys(n: number = LIMITS.DEFAULT_KEY_N, bits = 8): Trace<GeneratedKeys> {
  if (!Number.isInteger(n) || n < LIMITS.MIN_KEY_N || n > LIMITS.MAX_KEY_N) {
    throw new KnapsackError(
      "INPUT_TOO_LARGE",
      `Key length n must be between ${LIMITS.MIN_KEY_N} and ${LIMITS.MAX_KEY_N}.`,
    );
  }
  const privateKey = superincreasing.generate(n, bits);
  const total = sumBigInt(privateKey);
  const q = total + randomBelow(total) + 1n;

  let r = 1n;
  let rAttempts = 0n;
  while (true) {
    rAttempts += 1n;
    r = randomBelow(q - 1n) + 1n;
    if (gcd(r, q) === 1n) {
      break;
    }
  }

  const pubTrace = makePublicKey(privateKey, q, r);
  return {
    steps: pubTrace.steps,
    result: { privateKey, q, r, publicKey: pubTrace.result },
    stats: { operations: pubTrace.stats.operations + rAttempts },
  };
}

/** Encrypt a binary block of length publicKey.length. */
export function encryptBlock(bits: string, publicKey: readonly bigint[]): Trace<bigint> {
  if (bits.length !== publicKey.length) {
    throw new KnapsackError(
      "LENGTH_MISMATCH",
      `Message length ${bits.length} does not match key length ${publicKey.length}.`,
    );
  }
  for (let i = 0; i < bits.length; i++) {
    const ch = bits[i];
    if (ch !== "0" && ch !== "1") {
      throw new KnapsackError("INVALID_BITS", "Message must contain only '0' and '1'.");
    }
  }

  let ciphertext = 0n;
  const steps: Step[] = [];
  let ops = 0n;

  for (let i = 0; i < bits.length; i++) {
    ops += 1n;
    const bit = bits[i]!;
    const b = publicKey[i]!;
    const before = ciphertext;
    if (bit === "1") {
      ciphertext += b;
    }
    steps.push({
      id: `encrypt.bit.${i}`,
      phase: "encrypt",
      state: { index: i, bit, b, sumBefore: before, sumAfter: ciphertext },
      highlight: { indices: [i], label: bit === "1" ? "add" : "skip" },
      math: {
        templateKey: bit === "1" ? "encrypt.add" : "encrypt.skip",
        values: { b, sumBefore: before, sumAfter: ciphertext },
      },
      noteKey: bit === "1" ? "merkle.encrypt.add" : "merkle.encrypt.skip",
    });
  }

  return {
    steps,
    result: ciphertext,
    stats: { operations: ops },
  };
}

/** Decrypt a ciphertext BigInt using (privateKey, q, r). */
export function decryptBlock(
  ciphertext: bigint,
  privateKey: readonly bigint[],
  q: bigint,
  r: bigint,
): Trace<DecryptBlockResult> {
  validateKey(privateKey, q, r);
  if (ciphertext < 0n) {
    throw new KnapsackError("INVALID_CIPHERTEXT", "Ciphertext cannot be negative.");
  }

  const rInv = modInverse(r, q);
  const product = ciphertext * rInv;
  const transformed = mod(product, q);

  const trapdoorStep: Step = {
    id: "decrypt.trapdoor",
    phase: "decrypt",
    state: { ciphertext, rInv, product, q, transformed },
    math: {
      templateKey: "decrypt.trapdoor",
      values: { ciphertext, rInv, product, q, transformed },
    },
    noteKey: "merkle.decrypt.trapdoor",
  };

  const greedyTrace = superincreasing.solve(privateKey, transformed);
  const greedySteps: Step[] = greedyTrace.steps.map((s, idx) => ({
    ...s,
    id: `decrypt.greedy.${idx}`,
    phase: "decrypt",
  }));

  return {
    steps: [trapdoorStep, ...greedySteps],
    result: {
      bits: greedyTrace.result,
      rInv,
      product,
      transformed,
    },
    stats: { operations: 1n + greedyTrace.stats.operations },
  };
}
