import { bruteForceDecrypt, findEquivalentKeys, mitmDecrypt } from "../core/attacks";
import { KnapsackError } from "../core/errors";
import { lllSubsetSum } from "../core/lattice";
import type { AttackWorkerRequest, AttackWorkerResponse } from "./attack-protocol";

let cancelled = false;

self.onmessage = (event: MessageEvent<AttackWorkerRequest>) => {
  const msg = event.data;
  if (msg.type === "cancel") {
    cancelled = true;
    return;
  }

  cancelled = false;
  const start = performance.now();

  try {
    if (msg.job === "bruteForce") {
      const trace = bruteForceDecrypt(msg.params.publicKey, msg.params.ciphertext, msg.params.maxN);
      if (cancelled) return;
      const resp: AttackWorkerResponse = {
        type: "result",
        job: "bruteForce",
        solutions: trace.result,
        operations: trace.stats.operations,
        elapsedMs: Math.round(performance.now() - start),
      };
      self.postMessage(resp);
      return;
    }

    if (msg.job === "mitm") {
      const trace = mitmDecrypt(msg.params.publicKey, msg.params.ciphertext, msg.params.maxN);
      if (cancelled) return;
      const resp: AttackWorkerResponse = {
        type: "result",
        job: "mitm",
        solutions: trace.result,
        operations: trace.stats.operations,
        elapsedMs: Math.round(performance.now() - start),
      };
      self.postMessage(resp);
      return;
    }

    if (msg.job === "equivalentKeys") {
      const trace = findEquivalentKeys(msg.params.publicKey, msg.params.qMax, {
        ...(msg.budget !== undefined ? { budget: msg.budget } : {}),
        onProgress: (done, total) => {
          if (cancelled) {
            throw new KnapsackError("INPUT_TOO_LARGE", "Pekerjaan dibatalkan.");
          }
          const prog: AttackWorkerResponse = { type: "progress", done, total };
          self.postMessage(prog);
        },
      });
      if (cancelled) return;
      const resp: AttackWorkerResponse = {
        type: "result",
        job: "equivalentKeys",
        equivalentKeys: trace.result,
        operations: trace.stats.operations,
        elapsedMs: Math.round(performance.now() - start),
      };
      self.postMessage(resp);
      return;
    }

    if (msg.job === "lll") {
      const trace = lllSubsetSum(msg.params.publicKey, msg.params.target, {
        ...(msg.params.maxN !== undefined ? { maxN: msg.params.maxN } : {}),
        ...(msg.params.maxSteps !== undefined ? { maxSteps: msg.params.maxSteps } : {}),
        onProgress: (steps, maxSteps) => {
          if (cancelled) {
            throw new KnapsackError("INPUT_TOO_LARGE", "Pekerjaan dibatalkan.");
          }
          const prog: AttackWorkerResponse = {
            type: "progress",
            done: BigInt(steps),
            total: BigInt(maxSteps),
          };
          self.postMessage(prog);
        },
      });
      if (cancelled) return;
      const resp: AttackWorkerResponse = {
        type: "result",
        job: "lll",
        solutions: trace.result.solutions,
        density: trace.result.density,
        operations: trace.stats.operations,
        elapsedMs: Math.round(performance.now() - start),
      };
      self.postMessage(resp);
    }
  } catch (err) {
    if (err instanceof KnapsackError) {
      const resp: AttackWorkerResponse = {
        type: "error",
        code: err.code,
        message: err.message,
      };
      self.postMessage(resp);
    } else {
      const resp: AttackWorkerResponse = {
        type: "error",
        code: "INPUT_TOO_LARGE",
        message: err instanceof Error ? err.message : "Terjadi kesalahan di Worker.",
      };
      self.postMessage(resp);
    }
  }
};
