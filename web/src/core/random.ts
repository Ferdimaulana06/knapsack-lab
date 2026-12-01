import { KnapsackError } from "./errors";

/**
 * Generate a uniformly distributed random BigInt in [0, n) using CSPRNG
 * and rejection sampling (no modulo bias).
 */
export function randomBelow(n: bigint): bigint {
  if (n <= 0n) {
    throw new KnapsackError("INPUT_TOO_LARGE", "randomBelow bound n must be positive.");
  }
  if (n === 1n) {
    return 0n;
  }

  const cryptoObj = globalThis.crypto;
  if (!cryptoObj || typeof cryptoObj.getRandomValues !== "function") {
    throw new Error("Web Crypto API (crypto.getRandomValues) is unavailable.");
  }

  const bitLength = n.toString(2).length;
  const byteLength = Math.ceil(bitLength / 8);
  const topBits = bitLength % 8;
  const topMask = topBits === 0 ? 0xff : (1 << topBits) - 1;
  const bytes = new Uint8Array(byteLength);

  while (true) {
    cryptoObj.getRandomValues(bytes);
    bytes[0] = (bytes[0] ?? 0) & topMask;
    let candidate = 0n;
    for (const byte of bytes) {
      candidate = (candidate << 8n) | BigInt(byte);
    }
    if (candidate < n) {
      return candidate;
    }
  }
}
