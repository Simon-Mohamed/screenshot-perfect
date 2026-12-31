import { makeDoc } from "./day-5-run";
import { CookieJar, runAjax, runCookies, type NetEvent } from "./day-6-net";
import type { D6Task, Probe6 } from "./day-6-lab-data";

export interface D6Run {
  out: string[];
  error?: string | undefined;
  /** The finished page (ajax tasks), for the live view. */
  html?: string | undefined;
  events?: NetEvent[] | undefined;
  /** true / false per requirement, null for explain-it steps. */
  results?: (boolean | null)[] | undefined;
}

interface Once {
  out: string[];
  error?: string | undefined;
  events: NetEvent[];
  root: Element;
  jar?: CookieJar;
}

/** Runs the student's program once on a fresh page (or a fresh cookie jar). */
function once(code: string, t: D6Task): Once {
  const root = makeDoc(t.html).body;
  if (t.kind === "cookie") {
    const jar = new CookieJar();
    const r = runCookies(code, jar);
    return { out: r.out, error: r.error, events: [], root, jar };
  }
  const run = runAjax(code, root);
  return { out: run.logs, error: run.error, events: run.events, root };
}

function probe(o: Once, src: string): Probe6 {
  return {
    root: o.root,
    src,
    logs: o.out,
    events: o.events,
    ...(o.jar ? { jar: o.jar } : {}),
    text: (s) => o.root.querySelector(s)?.textContent ?? "",
    qa: (s) => Array.from(o.root.querySelectorAll(s)),
    requests: () =>
      o.events.filter((e) => e.text.startsWith("send() → ")).map((e) => e.text.slice(9)),
    uncaught: () => o.events.some((e) => e.kind === "uncaught"),
  };
}

/** Grades the student's code: every requirement gets a fresh run, so checks never affect each other. */
export function gradeTask(code: string, t: D6Task): D6Run {
  const first = once(code, t);
  const uncaught = first.events.find((e) => e.kind === "uncaught");
  const error = first.error ?? undefined;
  if (error) return { out: first.out, error, events: first.events };
  const results = t.reqs.map((r) => {
    if (!r.check) return null;
    const o = once(code, t);
    try {
      return r.check(probe(o, code));
    } catch {
      return false;
    }
  });
  return {
    out: first.out,
    ...(uncaught ? { error: uncaught.text } : {}),
    html: first.root.innerHTML,
    events: first.events,
    results,
  };
}
