import type { ErrorCode } from "../core/errors";
import type { EquivalentKey } from "../core/attacks";

export type AttackJob = "bruteForce" | "mitm" | "equivalentKeys";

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
  | { type: "cancel" };

export type AttackWorkerResponse =
  | { type: "progress"; done: bigint; total: bigint }
  | {
      type: "result";
      job: AttackJob;
      solutions?: string[];
      equivalentKeys?: EquivalentKey[];
      operations: bigint;
      elapsedMs: number;
      partial?: boolean;
    }
  | { type: "error"; code: ErrorCode; message: string };
