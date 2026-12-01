import { KnapsackError } from "./errors";
import type { Step, Trace } from "./trace";

function absBigInt(x: bigint): bigint {
  return x < 0n ? -x : x;
}

/** Floor division matching Python's // for BigInt (rounds toward -Infinity). */
function floorDiv(a: bigint, b: bigint): bigint {
  const q = a / b;
  const r = a % b;
  if (r !== 0n && r < 0n !== b < 0n) {
    return q - 1n;
  }
  return q;
}

/** Euclidean modulo matching Python's % for BigInt (result in [0, m) for m > 0). */
export function mod(a: bigint, m: bigint): bigint {
  const r = a % m;
  return r < 0n ? r + absBigInt(m) : r;
}

/** Return the non-negative greatest common divisor of a and b. */
export function gcd(a: bigint, b: bigint): bigint {
  let x = absBigInt(a);
  let y = absBigInt(b);
  while (y !== 0n) {
    const next = x % y;
    x = y;
    y = next;
  }
  return x;
}

/** Return (g, x, y) such that a * x + b * y === g === gcd(a, b). */
export function egcd(a: bigint, b: bigint): [bigint, bigint, bigint] {
  let oldR = a;
  let r = b;
  let oldS = 1n;
  let s = 0n;
  let oldT = 0n;
  let t = 1n;

  while (r !== 0n) {
    const q = floorDiv(oldR, r);
    [oldR, r] = [r, oldR - q * r];
    [oldS, s] = [s, oldS - q * s];
    [oldT, t] = [t, oldT - q * t];
  }

  if (oldR < 0n) {
    return [-oldR, -oldS, -oldT];
  }
  return [oldR, oldS, oldT];
}

/** Compute the modular multiplicative inverse of a modulo m using Extended Euclid. */
export function modInverse(a: bigint, m: bigint): bigint {
  if (m <= 1n) {
    throw new KnapsackError("R_OUT_OF_RANGE", "Modulus must be greater than 1.");
  }
  const [g, x] = egcd(mod(a, m), m);
  if (g !== 1n) {
    throw new KnapsackError("R_NOT_COPRIME", "Value is not coprime to modulus.");
  }
  return mod(x, m);
}

/** Compute modular inverse with full Extended Euclid trace. */
export function modInverseTrace(a: bigint, m: bigint): Trace<bigint> {
  if (m <= 1n) {
    throw new KnapsackError("R_OUT_OF_RANGE", "Modulus must be greater than 1.");
  }
  let oldR = mod(a, m);
  let r = m;
  let oldS = 1n;
  let s = 0n;
  let ops = 0n;
  const steps: Step[] = [];

  while (r !== 0n) {
    ops += 1n;
    const q = floorDiv(oldR, r);
    const nextR = oldR - q * r;
    const nextS = oldS - q * s;
    steps.push({
      id: `modinv.step.${steps.length}`,
      phase: "decrypt",
      state: { oldR, r, q, nextR, oldS, s, nextS },
    });
    oldR = r;
    r = nextR;
    oldS = s;
    s = nextS;
  }

  if (oldR !== 1n) {
    throw new KnapsackError("R_NOT_COPRIME", "Value is not coprime to modulus.");
  }
  return {
    steps,
    result: mod(oldS, m),
    stats: { operations: ops },
  };
}
