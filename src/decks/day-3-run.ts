import { show } from "./day-2-run";

export { show };

export interface Run3 {
  out: string[];
  error?: string;
}

/** Runs Day 3 code with a browser-style console and, optionally, a real DOM built from `html`. */
export function run3(code: string, html?: string): Run3 {
  const out: string[] = [];
  const console = { log: (...a: unknown[]) => void out.push(a.map((x) => show(x)).join(" ")) };
  // Server-side rendering has no DOM: the answer is only needed after a click in the browser.
  if (html !== undefined && typeof DOMParser === "undefined") return { out };
  const doc =
    html === undefined
      ? undefined
      : new DOMParser().parseFromString(`<body>${html}</body>`, "text/html");
  try {
    new Function("console", "document", code)(console, doc);
    return { out };
  } catch (e) {
    const err = e as Error;
    return { out, error: `Uncaught ${err.name}: ${err.message}` };
  }
}
