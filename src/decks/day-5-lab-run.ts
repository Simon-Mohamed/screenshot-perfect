import { ensureInnerText, makeDoc, runOnPage } from "./day-5-run";
import type { D5Task, Probe } from "./day-5-lab-data";

export interface D5Run {
  out: string[];
  error?: string | undefined;
  /** true / false per requirement, null for explain-it steps. Undefined when the code crashed. */
  results?: (boolean | null)[] | undefined;
}

function probe(root: Element, src: string): Probe {
  const el = (sel: string) => root.querySelector(sel) as (HTMLElement & { value: string }) | null;
  return {
    root,
    src,
    q: (s) => root.querySelector(s),
    qa: (s) => Array.from(root.querySelectorAll(s)),
    text: (s) => root.querySelector(s)?.textContent ?? "",
    type: (s, v) => {
      const e = el(s);
      if (!e) throw new Error(`No element matches ${s}`);
      e.value = v;
      e.dispatchEvent(new Event("input", { bubbles: true }));
    },
    click: (s) => {
      const e = root.querySelector(s);
      if (!e) throw new Error(`No element matches ${s}`);
      e.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true }));
    },
  };
}

/** Grades the student's code: every requirement gets a fresh page, so checks never affect each other. */
export function gradeTask(code: string, t: D5Task): D5Run {
  ensureInnerText();
  if (typeof DOMParser === "undefined") return { out: [] };
  const first: string[] = [];
  const firstRoot = makeDoc(t.html).body;
  const error = runOnPage(code, firstRoot, first);
  if (error) return { out: first, error };
  const results = t.reqs.map((r) => {
    if (!r.check) return null;
    const root = makeDoc(t.html).body;
    if (runOnPage(code, root, [])) return false;
    try {
      return r.check(probe(root, code));
    } catch {
      return false;
    }
  });
  return { out: first, results };
}
