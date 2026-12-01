/** Step and Trace types for algorithm execution and UI playback. */
export type TracePhase = "keygen" | "encrypt" | "decrypt" | "attack" | "solve";

export interface Step {
  id: string;
  phase: TracePhase;
  state: Readonly<Record<string, unknown>>;
  highlight?: {
    indices?: number[];
    label?: string;
  };
  math?: {
    templateKey: string;
    values: Record<string, bigint | string>;
  };
  noteKey?: string;
}

export interface Trace<R> {
  steps: Step[];
  result: R;
  stats: {
    operations: bigint;
  };
}
