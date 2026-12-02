import { KnapsackError } from "./errors";
import { LIMITS } from "./limits";
import { gcd } from "./modmath";
import type { Step, Trace } from "./trace";

export interface Rational {
  num: bigint;
  den: bigint;
}

export interface LllOptions {
  maxN?: number;
  maxSteps?: number;
  onProgress?: (steps: number, maxSteps: number) => void;
}

export interface LllResult {
  solutions: string[];
  density: number;
  scale: bigint;
}

const ZERO: Rational = { num: 0n, den: 1n };
const ONE: Rational = { num: 1n, den: 1n };
const DELTA: Rational = { num: 3n, den: 4n };

function rat(num: bigint, den: bigint = 1n): Rational {
  if (den === 0n) {
    throw new KnapsackError("INPUT_TOO_LARGE", "Rational denominator cannot be zero.");
  }
  if (num === 0n) return ZERO;
  const sign = den < 0n ? -1n : 1n;
  const n = num * sign;
  const d = den * sign;
  const g = gcd(n, d);
  return { num: n / g, den: d / g };
}

function addRat(a: Rational, b: Rational): Rational {
  if (a.num === 0n) return b;
  if (b.num === 0n) return a;
  return rat(a.num * b.den + b.num * a.den, a.den * b.den);
}

function subRat(a: Rational, b: Rational): Rational {
  if (b.num === 0n) return a;
  if (a.num === 0n) return { num: -b.num, den: b.den };
  return rat(a.num * b.den - b.num * a.den, a.den * b.den);
}

function mulRat(a: Rational, b: Rational): Rational {
  if (a.num === 0n || b.num === 0n) return ZERO;
  return rat(a.num * b.num, a.den * b.den);
}

function divRat(a: Rational, b: Rational): Rational {
  if (a.num === 0n) return ZERO;
  return rat(a.num * b.den, a.den * b.num);
}

function gteRat(a: Rational, b: Rational): boolean {
  return a.num * b.den >= b.num * a.den;
}

function roundRat(f: Rational): bigint {
  const { num, den } = f;
  if (num >= 0n) {
    return (2n * num + den) / (2n * den);
  }
  return -((-2n * num + den) / (2n * den));
}

function isqrtBigInt(n: bigint): bigint {
  if (n < 2n) return n;
  let x = n;
  let y = (x + 1n) >> 1n;
  while (y < x) {
    x = y;
    y = (x + n / x) >> 1n;
  }
  return x;
}

function bitLength(n: bigint): number {
  return n <= 0n ? 0 : n.toString(2).length;
}

function gramSchmidt(basis: readonly (readonly bigint[])[]): {
  bStar: Rational[][];
  mu: Rational[][];
  normSq: Rational[];
} {
  const n = basis.length;
  const m = n > 0 ? basis[0]!.length : 0;
  const bStar: Rational[][] = [];
  const mu: Rational[][] = Array.from({ length: n }, () => new Array<Rational>(n).fill(ZERO));
  const normSq: Rational[] = new Array<Rational>(n).fill(ZERO);

  for (let i = 0; i < n; i++) {
    mu[i]![i] = ONE;
    const v: Rational[] = basis[i]!.map((x) => rat(x));
    for (let j = 0; j < i; j++) {
      let coeff = ZERO;
      if (normSq[j]!.num !== 0n) {
        let dot = ZERO;
        for (let col = 0; col < m; col++) {
          dot = addRat(dot, mulRat(rat(basis[i]![col]!), bStar[j]![col]!));
        }
        coeff = divRat(dot, normSq[j]!);
      }
      mu[i]![j] = coeff;
      if (coeff.num !== 0n) {
        for (let col = 0; col < m; col++) {
          v[col] = subRat(v[col]!, mulRat(coeff, bStar[j]![col]!));
        }
      }
    }
    bStar.push(v);
    let sq = ZERO;
    for (let col = 0; col < m; col++) {
      sq = addRat(sq, mulRat(v[col]!, v[col]!));
    }
    normSq[i] = sq;
  }

  return { bStar, mu, normSq };
}

/** Run exact-rational LLL basis reduction with BigInt arithmetic. */
export function lllReduce(
  basis: readonly (readonly bigint[])[],
  maxSteps: number = LIMITS.MAX_LLL_STEPS,
  onProgress?: (steps: number, maxSteps: number) => void,
): { basis: bigint[][]; operations: bigint } {
  const n = basis.length;
  if (n === 0) return { basis: [], operations: 0n };
  const m = basis[0]!.length;
  const b: bigint[][] = basis.map((row) => [...row]);
  let { mu, normSq } = gramSchmidt(b);

  let k = 1;
  let ops = 0;
  while (k < n) {
    for (let j = k - 1; j >= 0; j--) {
      const q = roundRat(mu[k]![j]!);
      if (q !== 0n) {
        for (let col = 0; col < m; col++) {
          b[k]![col] = b[k]![col]! - q * b[j]![col]!;
        }
        for (let i = 0; i <= j; i++) {
          mu[k]![i] = subRat(mu[k]![i]!, mulRat(rat(q), mu[j]![i]!));
        }
      }
    }

    ops += 1;
    if (onProgress && ops % 25 === 0) {
      onProgress(ops, maxSteps);
    }
    if (ops > maxSteps) {
      throw new KnapsackError("INPUT_TOO_LARGE", `LLL exceeded step budget (${maxSteps}).`);
    }

    const muKm1 = mu[k]![k - 1]!;
    const rhs = mulRat(subRat(DELTA, mulRat(muKm1, muKm1)), normSq[k - 1]!);
    if (gteRat(normSq[k]!, rhs)) {
      k += 1;
    } else {
      const tmp = b[k]!;
      b[k] = b[k - 1]!;
      b[k - 1] = tmp;
      ({ mu, normSq } = gramSchmidt(b));
      k = Math.max(k - 1, 1);
    }
  }

  if (onProgress) {
    onProgress(ops, maxSteps);
  }
  return { basis: b, operations: BigInt(ops) };
}

/** Attempt Subset Sum recovery via Lagarias-Odlyzko LLL lattice reduction. */
export function lllSubsetSum(
  publicKey: readonly bigint[],
  target: bigint,
  options: LllOptions = {},
): Trace<LllResult> {
  const n = publicKey.length;
  const maxN = options.maxN ?? LIMITS.MAX_LLL_N;
  const maxSteps = options.maxSteps ?? LIMITS.MAX_LLL_STEPS;

  if (n === 0 || n > maxN) {
    throw new KnapsackError(
      "INPUT_TOO_LARGE",
      `Public key length ${n} must be between 1 and ${maxN} for LLL.`,
    );
  }

  let maxB = publicKey[0]!;
  for (const w of publicKey) {
    if (w > maxB) maxB = w;
  }
  if (maxB <= 1n) {
    throw new KnapsackError("INPUT_TOO_LARGE", "max(publicKey) must be > 1.");
  }

  const dens =
    n /
    Math.log2(
      Number(maxB <= 1n << 53n ? maxB : 1n << 53n) + (maxB > 1n << 53n ? bitLength(maxB) - 53 : 0),
    );
  const exactDensity =
    n /
    (bitLength(maxB) -
      1 +
      Math.log2(
        Number(maxB >> BigInt(Math.max(0, bitLength(maxB) - 53))) /
          Math.pow(2, Math.min(52, bitLength(maxB) - 1)),
      ));
  void dens;

  const scale = isqrtBigInt(BigInt(n)) + 1n;
  const basis: bigint[][] = [];
  for (let i = 0; i < n; i++) {
    const row = new Array<bigint>(n + 1).fill(0n);
    row[i] = 1n;
    row[n] = -scale * publicKey[i]!;
    basis.push(row);
  }
  const targetRow = new Array<bigint>(n + 1).fill(0n);
  targetRow[n] = scale * target;
  basis.push(targetRow);

  const { basis: reduced, operations } = lllReduce(basis, maxSteps, options.onProgress);

  const solutions: string[] = [];
  for (const row of reduced) {
    if (row[n] !== 0n) continue;
    const prefix = row.slice(0, n);
    let bits: bigint[] | null = null;
    if (prefix.every((v) => v === 0n || v === 1n)) {
      bits = prefix;
    } else if (prefix.every((v) => v === 0n || v === -1n)) {
      bits = prefix.map((v) => -v);
    }
    if (!bits) continue;

    let sum = 0n;
    for (let i = 0; i < n; i++) {
      if (bits[i] === 1n) sum += publicKey[i]!;
    }
    if (sum === target) {
      const bitstr = bits.map((b) => (b === 1n ? "1" : "0")).join("");
      if (!solutions.includes(bitstr)) {
        solutions.push(bitstr);
      }
    }
  }

  const steps: Step[] = [
    {
      id: "lll-result",
      phase: "attack",
      highlight: {
        label: `Reduksi LLL basis (${n + 1}x${n + 1}) selesai dalam ${operations} langkah Lovasz; ${solutions.length} kandidat valid.`,
      },
      state: {
        density: exactDensity.toFixed(4),
        operations: operations.toString(),
        solutions,
      },
    },
  ];

  return {
    steps,
    result: { solutions, density: exactDensity, scale },
    stats: { operations },
  };
}
