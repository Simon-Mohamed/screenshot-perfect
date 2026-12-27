import vm from "node:vm";
import { inspect } from "node:util";
import { fmt } from "../decks/fmt";

export { fmt };

/** A canned reply for the fetch calls used in the samples (no network is touched). */
const REPLIES: Record<string, { ok: boolean; status: number; body: unknown }> = {
  egypt: {
    ok: true,
    status: 200,
    body: [
      { name: { common: "Egypt" }, region: "Africa", capitalInfo: { latlng: [30.03, 31.23] } },
    ],
  },
  usa: {
    ok: true,
    status: 200,
    body: [
      {
        name: { common: "United States" },
        region: "Americas",
        capitalInfo: { latlng: [38.88, -77.01] },
      },
    ],
  },
  forecast: {
    ok: true,
    status: 200,
    body: { current_weather: { temperature: 24, windspeed: 12 } },
  },
};

const reply = (url: string) => {
  const key = url.includes("open-meteo") ? "forecast" : (url.split("/").pop()?.toLowerCase() ?? "");
  return REPLIES[key] ?? { ok: false, status: 404, body: { message: "Not Found" } };
};

const show = (a: unknown): string => {
  if (Object.prototype.toString.call(a) !== "[object Promise]") return fmt(a);
  const t = inspect(a).replace(/^Promise \{ (.*) \}$/s, "$1");
  if (t === "<pending>") return "Promise {<pending>}";
  if (t.startsWith("<rejected> ")) return `Promise {<rejected>: ${t.slice(11)}}`;
  return `Promise {<fulfilled>: ${t}}`;
};

/** Really runs a sample the way a classic script runs in a browser (window, timers, promises, fetch) and returns what the console shows. */
export async function runSample(code: string): Promise<string[]> {
  const out: string[] = [];
  const timers: { at: number; seq: number; fn: () => void }[] = [];
  let seq = 0;
  let clock = 0; // fake Date.now
  let now = 0; // virtual time of the event loop
  const log = (...args: unknown[]) => {
    const lines = args.map(show).join(" ").split("\n");
    while (lines.length > 1 && lines[lines.length - 1] === "") lines.pop();
    out.push(...lines);
  };
  const ctx = vm.createContext({
    console: { log },
    structuredClone,
    // every call moves a fake clock forward, so "wait 3 seconds" loops end at once
    Date: { now: () => (clock += 1000) },
    fetch: (url: string) =>
      new Promise((resolve) => {
        const r = reply(String(url));
        timers.push({
          at: now + 100,
          seq: seq++,
          fn: () => resolve({ ok: r.ok, status: r.status, json: () => Promise.resolve(r.body) }),
        });
      }),
    setTimeout: (fn: () => void, ms = 0) => {
      timers.push({ at: now + ms, seq: seq++, fn: () => fn() });
      return seq;
    },
    setInterval: (fn: () => void, ms = 0) => {
      for (let n = 1; n <= 3; n++) timers.push({ at: now + ms * n, seq: seq++, fn: () => fn() });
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
  const settle = () => new Promise<void>((r) => setImmediate(r)); // lets promise jobs run
  try {
    vm.runInContext(code, ctx);
    await settle();
    // timers fire in time order on a virtual clock; promise jobs run between them
    while (timers.length) {
      timers.sort((a, b) => a.at - b.at || a.seq - b.seq);
      const t = timers.shift()!;
      now = Math.max(now, t.at);
      t.fn();
      await settle();
    }
  } catch (e) {
    fail(e);
  }
  return out;
}
