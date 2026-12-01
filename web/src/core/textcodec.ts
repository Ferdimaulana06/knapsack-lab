import { KnapsackError } from "./errors";
import { LIMITS } from "./limits";
import { decryptBlock, encryptBlock } from "./merkle-hellman";

const encoder = new TextEncoder();
const decoder = new TextDecoder("utf-8", { fatal: true });

function validateBits(bits: string): void {
  for (let i = 0; i < bits.length; i++) {
    const ch = bits[i];
    if (ch !== "0" && ch !== "1") {
      throw new KnapsackError("INVALID_BITS", "Bit string must contain only '0' and '1'.");
    }
  }
}

/** Encode UTF-8 text to a bit string (MSB first per byte) and return { bits, byteLength }. */
export function textToBits(text: string): { bits: string; byteLength: number } {
  if (text.length > LIMITS.MAX_TEXT_CHARS) {
    throw new KnapsackError(
      "INPUT_TOO_LARGE",
      `Text length exceeds limit of ${LIMITS.MAX_TEXT_CHARS} characters.`,
    );
  }
  const raw = encoder.encode(text);
  const parts: string[] = [];
  for (const byte of raw) {
    parts.push(byte.toString(2).padStart(8, "0"));
  }
  return { bits: parts.join(""), byteLength: raw.length };
}

/** Decode a bit string back to UTF-8 text using the original byteLength. */
export function bitsToText(bits: string, byteLength: number): string {
  validateBits(bits);
  if (byteLength < 0) {
    throw new KnapsackError("LENGTH_MISMATCH", "byteLength cannot be negative.");
  }
  const needed = byteLength * 8;
  if (bits.length < needed) {
    throw new KnapsackError("LENGTH_MISMATCH", "Not enough bits for the given byteLength.");
  }
  const raw = new Uint8Array(byteLength);
  for (let i = 0; i < byteLength; i++) {
    raw[i] = parseInt(bits.slice(i * 8, i * 8 + 8), 2);
  }
  return decoder.decode(raw);
}

/** Split bits into fixed-size blocks, right-padding the final block with '0'. */
export function splitBlocks(bits: string, blockSize: number): string[] {
  validateBits(bits);
  if (!Number.isInteger(blockSize) || blockSize <= 0) {
    throw new KnapsackError("INPUT_TOO_LARGE", "blockSize must be positive.");
  }
  if (bits.length === 0) {
    return [];
  }
  const blocks: string[] = [];
  for (let i = 0; i < bits.length; i += blockSize) {
    const chunk = bits.slice(i, i + blockSize);
    blocks.push(chunk.length < blockSize ? chunk.padEnd(blockSize, "0") : chunk);
  }
  return blocks;
}

/** Encrypt UTF-8 text block-by-block, returning { ciphertexts, byteLength }. */
export function encryptText(
  text: string,
  publicKey: readonly bigint[],
): { ciphertexts: bigint[]; byteLength: number } {
  const { bits, byteLength } = textToBits(text);
  const blocks = splitBlocks(bits, publicKey.length);
  const ciphertexts = blocks.map((block) => encryptBlock(block, publicKey).result);
  return { ciphertexts, byteLength };
}

/** Decrypt a sequence of block ciphertexts back to UTF-8 text. */
export function decryptText(
  ciphertexts: readonly bigint[],
  byteLength: number,
  privateKey: readonly bigint[],
  q: bigint,
  r: bigint,
): string {
  const blocks = ciphertexts.map((c) => decryptBlock(c, privateKey, q, r).result.bits);
  return bitsToText(blocks.join(""), byteLength);
}
