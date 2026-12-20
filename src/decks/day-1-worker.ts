import { traceProgram, type RunOptions } from "./day-1-engine";

/** Runs student-edited code off the main thread, so an endless loop can be stopped. */
export interface TraceRequest extends RunOptions {
  code: string;
  probes?: number[];
  watch?: string[];
}

self.onmessage = (e: MessageEvent<TraceRequest>) => {
  self.postMessage(traceProgram(e.data));
};
