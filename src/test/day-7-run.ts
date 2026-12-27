import vm from "node:vm";

/** Console-like formatting used by Day 7's displayed outputs: strings raw at the top level, quoted inside values. */
export function fmt(v: unknown, top = true): string {
  if (typeof v === "string") return top ? v : `'${v}'`;
  if (typeof v === "function") return `ƒ ${(v as { name: string }).name || "(anonymous)"}()`;
  if (Array.isArray(v))
    return v.length === 0 ? "[]" : `[${v.map((x) => fmt(x, false)).join(", ")}]`;
  if (v && typeof v === "object") {
    const e = Object.entries(v as Record<string, unknown>);
    if (e.length === 0) return "{}";
    return `{${e.map(([k, x]) => `${/^[A-Za-z_$][\w$]*$/.test(k) ? k : `'${k}'`}: ${fmt(x, false)}`).join(", ")}}`;
  }
  return String(v);
}

/** Really runs a sample the way a classic script runs in a browser (window, timers) and returns what the console shows. */
export function runSample(code: string): string[] {
  const out: string[] = [];
  const timers: { at: number; seq: number; fn: () => void }[] = [];
  let seq = 0;
  const log = (...args: unknown[]) => {
    const lines = args
      .map((a) => fmt(a))
      .join(" ")
      .split("\n");
    while (lines.length > 1 && lines[lines.length - 1] === "") lines.pop();
    out.push(...lines);
  };
  const ctx = vm.createContext({
    console: { log },
    structuredClone,
    setTimeout: (fn: () => void, ms = 0) => {
      timers.push({ at: ms, seq: seq++, fn: () => fn() });
      return seq;
    },
    setInterval: (fn: () => void, ms = 0) => {
      for (let n = 1; n <= 3; n++) timers.push({ at: ms * n, seq: seq++, fn: () => fn() });
      return seq;
    },
  });
  vm.runInContext("var window = globalThis;", ctx);
  const fail = (e: unknown) => out.push(`${(e as Error).name}: ${(e as Error).message}`);
  try {
    new vm.Script(code); // a syntax error stops everything before any line runs
  } catch (e) {
    fail(e);
    return out;
  }
  try {
    vm.runInContext(code, ctx);
    while (timers.length) {
      timers.sort((a, b) => a.at - b.at || a.seq - b.seq);
      const t = timers.shift()!;
      t.fn();
    }
  } catch (e) {
    fail(e);
  }
  return out;
}
