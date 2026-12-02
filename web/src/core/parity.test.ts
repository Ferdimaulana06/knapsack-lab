import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import * as attacks from "./attacks";
import { KnapsackError } from "./errors";
import * as knapsack01 from "./knapsack01";
import * as knapsackVariants from "./knapsack-variants";
import * as lattice from "./lattice";
import * as merkleHellman from "./merkle-hellman";
import * as modmath from "./modmath";
import * as subsetSum from "./subset-sum";
import * as superincreasing from "./superincreasing";
import * as textcodec from "./textcodec";

interface VectorFile<T = Record<string, unknown>> {
  module: string;
  version: number;
  cases: Array<{
    id: string;
    description: string;
    input: T;
    expected: Record<string, unknown>;
  }>;
}

function loadVector(filename: string): VectorFile {
  const path = resolve(__dirname, "../../../shared/test-vectors", filename);
  return JSON.parse(readFileSync(path, "utf8")) as VectorFile;
}

function expectErrorCode(fn: () => unknown, code: string): void {
  try {
    fn();
    expect.unreachable(`Expected KnapsackError(${code}) to be thrown`);
  } catch (err) {
    expect(err).toBeInstanceOf(KnapsackError);
    expect((err as KnapsackError).code).toBe(code);
  }
}

describe("cross-language parity with Python test vectors", () => {
  it("matches modmath.json", () => {
    const vec = loadVector("modmath.json");
    for (const c of vec.cases) {
      const op = c.input.op as string;
      if (op === "gcd") {
        expect(modmath.gcd(BigInt(c.input.a as string), BigInt(c.input.b as string))).toBe(
          BigInt(c.expected.value as string),
        );
      } else if (op === "egcd") {
        const [g, x, y] = modmath.egcd(BigInt(c.input.a as string), BigInt(c.input.b as string));
        expect(g).toBe(BigInt(c.expected.g as string));
        expect(x).toBe(BigInt(c.expected.x as string));
        expect(y).toBe(BigInt(c.expected.y as string));
      } else if (op === "mod_inverse") {
        if ("error" in c.expected) {
          expectErrorCode(
            () => modmath.modInverse(BigInt(c.input.a as string), BigInt(c.input.m as string)),
            c.expected.error as string,
          );
        } else {
          expect(modmath.modInverse(BigInt(c.input.a as string), BigInt(c.input.m as string))).toBe(
            BigInt(c.expected.value as string),
          );
        }
      }
    }
  });

  it("matches superincreasing.json", () => {
    const vec = loadVector("superincreasing.json");
    for (const c of vec.cases) {
      const seq = (c.input.seq as string[]).map(BigInt);
      if (c.input.op === "is_superincreasing") {
        expect(superincreasing.isSuperincreasing(seq)).toBe(c.expected.valid);
      } else if (c.input.op === "solve") {
        const target = BigInt(c.input.target as string);
        if ("error" in c.expected) {
          expectErrorCode(() => superincreasing.solve(seq, target), c.expected.error as string);
        } else {
          const trace = superincreasing.solve(seq, target);
          expect(trace.result).toBe(c.expected.bits);
          expect(trace.steps.length).toBe(c.expected.step_count);
        }
      }
    }
  });

  it("matches merkle_hellman.json", () => {
    const vec = loadVector("merkle_hellman.json");
    for (const c of vec.cases) {
      const op = c.input.op as string;
      if (op === "make_public_key") {
        const priv = (c.input.private_key as string[]).map(BigInt);
        const q = BigInt(c.input.q as string);
        const r = BigInt(c.input.r as string);
        if ("error" in c.expected) {
          expectErrorCode(
            () => merkleHellman.makePublicKey(priv, q, r),
            c.expected.error as string,
          );
        } else {
          const pub = merkleHellman.makePublicKey(priv, q, r).result;
          expect(pub.map(String)).toEqual(c.expected.public_key);
        }
      } else if (op === "encrypt_decrypt") {
        const priv = (c.input.private_key as string[]).map(BigInt);
        const q = BigInt(c.input.q as string);
        const r = BigInt(c.input.r as string);
        const bits = c.input.bits as string;
        const pub = merkleHellman.makePublicKey(priv, q, r).result;
        const cipher = merkleHellman.encryptBlock(bits, pub).result;
        expect(cipher).toBe(BigInt(c.expected.ciphertext as string));
        const dec = merkleHellman.decryptBlock(cipher, priv, q, r).result;
        expect(dec.rInv).toBe(BigInt(c.expected.r_inv as string));
        expect(dec.product).toBe(BigInt(c.expected.product as string));
        expect(dec.transformed).toBe(BigInt(c.expected.transformed as string));
        expect(dec.bits).toBe(c.expected.bits);
      } else if (op === "encrypt_block") {
        const pub = (c.input.public_key as string[]).map(BigInt);
        expectErrorCode(
          () => merkleHellman.encryptBlock(c.input.bits as string, pub),
          c.expected.error as string,
        );
      } else if (op === "decrypt_block") {
        const priv = (c.input.private_key as string[]).map(BigInt);
        const q = BigInt(c.input.q as string);
        const r = BigInt(c.input.r as string);
        const cipher = BigInt(c.input.ciphertext as string);
        expectErrorCode(
          () => merkleHellman.decryptBlock(cipher, priv, q, r),
          c.expected.error as string,
        );
      }
    }
  });

  it("matches textcodec.json", () => {
    const vec = loadVector("textcodec.json");
    for (const c of vec.cases) {
      const text = c.input.text as string;
      const pub = (c.input.public_key as string[]).map(BigInt);
      const { bits, byteLength } = textcodec.textToBits(text);
      expect(bits).toBe(c.expected.bits);
      expect(byteLength).toBe(c.expected.byte_length);
      expect(textcodec.splitBlocks(bits, pub.length)).toEqual(c.expected.blocks);
      const enc = textcodec.encryptText(text, pub);
      expect(enc.ciphertexts.map(String)).toEqual(c.expected.ciphertexts);
    }
  });

  it("matches knapsack01.json", () => {
    const vec = loadVector("knapsack01.json");
    for (const c of vec.cases) {
      const items = (c.input.items as string[][]).map(
        ([w, v]) => [BigInt(w!), BigInt(v!)] as const,
      );
      const cap = BigInt(c.input.capacity as string);
      const dpRes = knapsack01.dp(items, cap).result;
      const bfRes = knapsack01.bruteForce(items, cap).result;
      expect(dpRes.bestValue).toBe(BigInt(c.expected.best_value as string));
      expect(bfRes.bestValue).toBe(BigInt(c.expected.bf_best_value as string));
      expect(dpRes.solutions).toEqual(c.expected.solutions);
    }
  });

  it("matches knapsack_variants.json", () => {
    const vec = loadVector("knapsack_variants.json");
    for (const c of vec.cases) {
      const cap = BigInt(c.input.capacity as string);
      if (c.input.variant === "bounded") {
        const items = (c.input.items as string[][]).map(
          ([w, v, b]) => [BigInt(w!), BigInt(v!), BigInt(b!)] as const,
        );
        const res = knapsackVariants.boundedDp(items, cap).result;
        expect(res.bestValue).toBe(BigInt(c.expected.best_value as string));
        expect(res.solution).toEqual(c.expected.solution);
      } else {
        const items = (c.input.items as string[][]).map(
          ([w, v]) => [BigInt(w!), BigInt(v!)] as const,
        );
        const res = knapsackVariants.unboundedDp(items, cap).result;
        expect(res.bestValue).toBe(BigInt(c.expected.best_value as string));
        expect(res.solution).toEqual(c.expected.solution);
      }
    }
  });

  it("matches subset_sum.json", () => {
    const vec = loadVector("subset_sum.json");
    for (const c of vec.cases) {
      const nums = (c.input.numbers as string[]).map(BigInt);
      const target = BigInt(c.input.target as string);
      const bf = subsetSum.bruteForce(nums, target).result;
      const dp = subsetSum.dp(nums, target).result;
      const mitm = subsetSum.meetInTheMiddle(nums, target).result;
      expect(bf.choiceBits).toEqual(c.expected.choice_bits);
      expect(dp.choiceBits).toEqual(c.expected.choice_bits);
      expect(mitm.choiceBits).toEqual(c.expected.choice_bits);
      expect(bf.solutions.map((s) => s.map(String))).toEqual(c.expected.solutions);
    }
  });

  it("matches attacks.json (including 1623 equivalent keys)", () => {
    const vec = loadVector("attacks.json");
    for (const c of vec.cases) {
      const pub = (c.input.public_key as string[]).map(BigInt);
      if (c.input.op === "decrypt") {
        const cipher = BigInt(c.input.ciphertext as string);
        expect(attacks.bruteForceDecrypt(pub, cipher).result).toEqual(c.expected.solutions);
        expect(attacks.mitmDecrypt(pub, cipher).result).toEqual(c.expected.mitm_solutions);
      } else if (c.input.op === "find_equivalent_keys") {
        const qMax = BigInt(c.input.q_max as string);
        const eq = attacks.findEquivalentKeys(pub, qMax).result;
        expect(eq.length).toBe(c.expected.count);
        expect(eq.some((k) => k.q === 61n && k.r === 17n)).toBe(c.expected.contains_61_17);
      }
    }
  }, 15_000);

  it("matches lattice.json (exact rational LLL)", () => {
    const vec = loadVector("lattice.json");
    for (const c of vec.cases) {
      const pub = (c.input.public_key as string[]).map(BigInt);
      const target = BigInt(c.input.target as string);
      const res = lattice.lllSubsetSum(pub, target);
      expect(res.result.solutions).toEqual(c.expected.solutions);
      expect(res.stats.operations.toString()).toBe(c.expected.operations);
    }
  }, 15_000);
});
