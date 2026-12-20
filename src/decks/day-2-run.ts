/** Runs Day 2 code with a console that prints like the browser console (arrays as ['a', 'b']). */
export function show(v: unknown, top = true): string {
  if (typeof v === "string") return top ? v : `'${v}'`;
  if (Array.isArray(v)) return `[${v.map((x) => show(x, false)).join(", ")}]`;
  if (typeof v === "function") return `ƒ ${(v as { name?: string }).name ?? ""}`.trim();
  if (v !== null && typeof v === "object") {
    return `{ ${Object.entries(v as Record<string, unknown>)
      .map(([k, x]) => `${k}: ${show(x, false)}`)
      .join(", ")} }`;
  }
  if (Object.is(v, -0)) return "-0";
  return String(v);
}

export interface RunResult {
  out: string[];
  error?: string;
}

export function runCode(code: string): RunResult {
  const out: string[] = [];
  const console = { log: (...a: unknown[]) => void out.push(a.map((x) => show(x)).join(" ")) };
  try {
    new Function("console", code)(console);
  } catch (e) {
    const err = e as Error;
    return { out, error: `Uncaught ${err.name}: ${err.message}` };
  }
  return { out };
}

/** Wrapper so student code can contain `while (true)`: it runs in a Worker stopped after 2 s. */
export function runEdited(code: string, timeoutMs = 2000): Promise<RunResult> {
  if (typeof Worker === "undefined") return Promise.resolve(runCode(code));
  return new Promise((resolve) => {
    let worker: Worker;
    try {
      worker = new Worker(new URL("./day-2-worker.ts", import.meta.url), { type: "module" });
    } catch {
      resolve({ out: [], error: "This browser cannot run edited code here." });
      return;
    }
    const finish = (r: RunResult) => {
      clearTimeout(timer);
      worker.terminate();
      resolve(r);
    };
    const timer = setTimeout(
      () =>
        finish({
          out: [],
          error: "Stopped: the program ran for too long. Is there a loop that never ends?",
        }),
      timeoutMs,
    );
    worker.onmessage = (e: MessageEvent<RunResult>) => finish(e.data);
    worker.onerror = () => finish({ out: [], error: "The program could not run." });
    worker.postMessage(code);
  });
}
