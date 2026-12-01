/** Shared cross-language error codes matching Python knapsack_lab.errors. */
export const ERROR_CODES = [
  "NOT_SUPERINCREASING",
  "Q_TOO_SMALL",
  "R_NOT_COPRIME",
  "R_OUT_OF_RANGE",
  "INVALID_BITS",
  "LENGTH_MISMATCH",
  "INVALID_CIPHERTEXT",
  "INPUT_TOO_LARGE",
] as const;

export type ErrorCode = (typeof ERROR_CODES)[number];

/** Domain error with a cross-language error code. */
export class KnapsackError extends Error {
  readonly code: ErrorCode;

  constructor(code: ErrorCode, message: string) {
    super(`[${code}] ${message}`);
    this.name = "KnapsackError";
    this.code = code;
  }
}
