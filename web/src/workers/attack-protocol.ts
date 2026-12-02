import type { ErrorCode } from "../core/errors";
import type { EquivalentKey } from "../core/attacks";

export type AttackJob = "bruteForce" | "mitm" | "equivalentKeys" | "lll";

export type AttackWorkerRequest =
  | {
      type: "start";
      job: "bruteForce";
      params: { publicKey: bigint[]; ciphertext: bigint; maxN?: number };
      budget?: bigint;
    }
  | {
      type: "start";
      job: "mitm";
      params: { publicKey: bigint[]; ciphertext: bigint; maxN?: number };
      budget?: bigint;
    }
  | {
      type: "start";
      job: "equivalentKeys";
      params: { publicKey: bigint[]; qMax: bigint };
      budget?: bigint;
    }
  | {
      type: "start";
      job: "lll";
      params: { publicKey: bigint[]; target: bigint; maxN?: number; maxSteps?: number };
      budget?: bigint;
    }
  | { type: "cancel" };

export type AttackWorkerResponse =
  | { type: "progress"; done: bigint; total: bigint }
  | {
      type: "result";
      job: AttackJob;
      solutions?: string[];
      equivalentKeys?: EquivalentKey[];
      density?: number;
      operations: bigint;
      elapsedMs: number;
      partial?: boolean;
    }
  | { type: "error"; code: ErrorCode; message: string };
