import { traceProgram, type TraceResult } from "./day-1-engine";
import type { TraceRequest } from "./day-1-worker";

const EMPTY: TraceResult = { steps: [], declLine: {}, out: [], page: [], dialogs: [] };

/**
 * Runs code the student typed. In a browser it runs in a Worker that is stopped after two seconds,
 * so `while (true) {}` cannot freeze the presentation. Without Worker support (tests, old
 * browsers) it falls back to the guarded in-thread tracer.
 */
export function runEdited(req: TraceRequest, timeoutMs = 2000): Promise<TraceResult> {
  if (typeof Worker === "undefined") return Promise.resolve(traceProgram(req));
  return new Promise((resolve) => {
    let worker: Worker;
    try {
      worker = new Worker(new URL("./day-1-worker.ts", import.meta.url), { type: "module" });
    } catch {
      resolve({ ...EMPTY, error: "This browser cannot run edited code here." });
      return;
    }
    const finish = (r: TraceResult) => {
      clearTimeout(timer);
      worker.terminate();
      resolve(r);
    };
    const timer = setTimeout(
      () =>
        finish({
          ...EMPTY,
          error: "Stopped: the program ran for too long. Is there a loop that never ends?",
        }),
      timeoutMs,
    );
    worker.onmessage = (e: MessageEvent<TraceResult>) => finish(e.data);
    worker.onerror = () => finish({ ...EMPTY, error: "This browser could not run edited code." });
    worker.postMessage(req);
  });
}
