import { useCallback, useEffect, useRef, useState } from "react";
import type {
  AttackJob,
  AttackWorkerRequest,
  AttackWorkerResponse,
} from "../workers/attack-protocol";

export interface WorkerRunState {
  running: boolean;
  activeJob: AttackJob | null;
  progress: { done: bigint; total: bigint } | null;
  lastResult: Extract<AttackWorkerResponse, { type: "result" }> | null;
  error: string | null;
  cancelled: boolean;
}

export function useAttackWorker() {
  const workerRef = useRef<Worker | null>(null);
  const [state, setState] = useState<WorkerRunState>({
    running: false,
    activeJob: null,
    progress: null,
    lastResult: null,
    error: null,
    cancelled: false,
  });

  const terminateWorker = useCallback(() => {
    if (workerRef.current) {
      workerRef.current.terminate();
      workerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => terminateWorker();
  }, [terminateWorker]);

  const start = useCallback(
    (req: Extract<AttackWorkerRequest, { type: "start" }>) => {
      terminateWorker();
      const worker = new Worker(new URL("../workers/attack.worker.ts", import.meta.url), {
        type: "module",
      });
      workerRef.current = worker;

      setState({
        running: true,
        activeJob: req.job,
        progress: null,
        lastResult: null,
        error: null,
        cancelled: false,
      });

      worker.onmessage = (ev: MessageEvent<AttackWorkerResponse>) => {
        const msg = ev.data;
        if (msg.type === "progress") {
          setState((prev) => ({
            ...prev,
            progress: { done: msg.done, total: msg.total },
          }));
        } else if (msg.type === "result") {
          setState({
            running: false,
            activeJob: msg.job,
            progress: null,
            lastResult: msg,
            error: null,
            cancelled: false,
          });
          terminateWorker();
        } else if (msg.type === "error") {
          setState({
            running: false,
            activeJob: req.job,
            progress: null,
            lastResult: null,
            error: msg.message,
            cancelled: false,
          });
          terminateWorker();
        }
      };

      worker.onerror = (err) => {
        setState({
          running: false,
          activeJob: req.job,
          progress: null,
          lastResult: null,
          error: err.message || "Worker gagal dijalankan.",
          cancelled: false,
        });
        terminateWorker();
      };

      worker.postMessage(req);
    },
    [terminateWorker],
  );

  const cancel = useCallback(() => {
    if (workerRef.current) {
      try {
        workerRef.current.postMessage({ type: "cancel" } satisfies AttackWorkerRequest);
      } catch {
        // Ignore if already terminated
      }
      terminateWorker();
    }
    setState((prev) => ({
      ...prev,
      running: false,
      progress: null,
      cancelled: true,
    }));
  }, [terminateWorker]);

  return { state, start, cancel };
}
