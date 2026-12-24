import { show } from "./day-2-run";

/**
 * Day 5 runtime. Every DOM/BOM example really runs: against a real DOM (the browser's own, or jsdom in
 * tests), with a console that prints like the browser console. Nothing a slide shows is typed by hand.
 */

/** Relative URLs in demo pages resolve against this base, so `img.src` is the same everywhere. */
export const BASE = "https://iti.example/app/";

export function makeDoc(html: string, title = "ITI Menu"): Document {
  return new DOMParser().parseFromString(
    `<!doctype html><html><head><base href="${BASE}"><title>${title}</title></head><body>${html}</body></html>`,
    "text/html",
  );
}

/** `innerText` is a layout feature jsdom does not implement; for detached pages it equals textContent. */
export function ensureInnerText() {
  if (typeof Element === "undefined" || "innerText" in Element.prototype) return;
  Object.defineProperty(Element.prototype, "innerText", {
    configurable: true,
    get(this: Element) {
      return this.textContent ?? "";
    },
    set(this: Element, v: unknown) {
      this.textContent = String(v);
    },
  });
}

const tag = (v: unknown) => Object.prototype.toString.call(v).slice(8, -1);

/** console.log formatting: elements print as HTML, collections as `NodeList(3)`. */
export function format(v: unknown): string {
  if (v !== null && typeof v === "object") {
    const o = v as { nodeType?: number; outerHTML?: string; length?: number };
    if (o.nodeType === 1 && typeof o.outerHTML === "string") return o.outerHTML;
    const t = tag(v);
    if (t === "NodeList" || t === "HTMLCollection") return `${t}(${o.length ?? 0})`;
  }
  return show(v);
}

export function makeConsole(lines: string[]) {
  return { log: (...a: unknown[]) => void lines.push(a.map(format).join(" ")) };
}

/**
 * The `document` a demo sees. It is scoped to `root` so a demo on a slide only touches its own page,
 * yet reads like the real thing: document.getElementById, querySelector, createElement, forms, images…
 */
export function scopedDocument(root: Element): Record<string, unknown> {
  const doc = root.ownerDocument;
  return {
    title: doc.title,
    body: root,
    getElementById: (id: string) => root.querySelector(`[id="${id}"]`),
    getElementsByTagName: (n: string) => root.getElementsByTagName(n),
    getElementsByClassName: (n: string) => root.getElementsByClassName(n),
    getElementsByName: (n: string) => root.querySelectorAll(`[name="${n}"]`),
    querySelector: (s: string) => root.querySelector(s),
    querySelectorAll: (s: string) => root.querySelectorAll(s),
    createElement: (n: string) => doc.createElement(n),
    createTextNode: (t: string) => doc.createTextNode(t),
    forms: root.getElementsByTagName("form"),
    images: root.getElementsByTagName("img"),
    links: root.querySelectorAll("a[href]"),
  };
}

/** Runs code against a page. Returns an error message, or undefined when it finished. */
export function runOnPage(code: string, root: Element, lines: string[]): string | undefined {
  ensureInnerText();
  try {
    new Function("document", "console", code)(scopedDocument(root), makeConsole(lines));
    return undefined;
  } catch (e) {
    const err = e as Error;
    return `Uncaught ${err.name}: ${err.message}`;
  }
}

/** A scripted user action: "click #btn", "type #name Hi", "change #name". */
export function act(root: Element, spec: string): void {
  const [verb, sel, ...rest] = spec.split(" ") as [string, string, ...string[]];
  const el = root.querySelector(sel) as (HTMLElement & { value: string }) | null;
  if (!el) throw new Error(`No element matches ${sel}`);
  if (verb === "click") {
    el.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true }));
  } else if (verb === "type") {
    for (const ch of rest.join(" ")) {
      el.value += ch;
      el.dispatchEvent(new Event("input", { bubbles: true }));
      el.dispatchEvent(new KeyboardEvent("keyup", { key: ch, bubbles: true }));
    }
  } else if (verb === "change") {
    el.dispatchEvent(new Event("change", { bubbles: true }));
  } else throw new Error(`Unknown action ${spec}`);
}

export interface Run5 {
  out: string[];
  error?: string | undefined;
}

/** Builds the page, runs the code, then performs the scripted user actions. */
export function simulate(html: string, code: string, actions: readonly string[] = []): Run5 {
  const out: string[] = [];
  if (typeof DOMParser === "undefined") return { out };
  const root = makeDoc(html).body;
  const error = runOnPage(code, root, out);
  if (error) return { out, error };
  for (const a of actions) act(root, a);
  return { out };
}

/* ───────── timers on a virtual clock: the real semantics, instantly ───────── */

export interface TimerEvent {
  t: number;
  line: string;
}

/** Runs setTimeout / setInterval / clearInterval code on a virtual clock (up to 30 s, 60 events). */
export function runTimers(code: string): { events: TimerEvent[]; error?: string } {
  const events: TimerEvent[] = [];
  let now = 0;
  let nextId = 1;
  const queue = new Map<number, { at: number; fn: () => void; every?: number }>();
  const add = (fn: () => void, ms: number, repeat: boolean) => {
    const id = nextId++;
    const wait = Math.max(0, Number(ms) || 0);
    queue.set(id, { at: now + wait, fn, ...(repeat ? { every: Math.max(1, wait) } : {}) });
    return id;
  };
  const sandbox = {
    log: (...a: unknown[]) => events.push({ t: now, line: a.map(format).join(" ") }),
  };
  try {
    new Function("console", "setTimeout", "setInterval", "clearInterval", "clearTimeout", code)(
      sandbox,
      (fn: () => void, ms: number) => add(fn, ms, false),
      (fn: () => void, ms: number) => add(fn, ms, true),
      (id: number) => queue.delete(id),
      (id: number) => queue.delete(id),
    );
    let guard = 0;
    while (queue.size > 0 && guard++ < 60) {
      const [id, job] = [...queue.entries()].sort((a, b) => a[1].at - b[1].at || a[0] - b[0])[0]!;
      if (job.at > 30000) break;
      now = job.at;
      if (job.every) job.at = now + job.every;
      else queue.delete(id);
      job.fn();
    }
    return { events };
  } catch (e) {
    const err = e as Error;
    return { events, error: `Uncaught ${err.name}: ${err.message}` };
  }
}

export const timerLines = (events: readonly TimerEvent[]) =>
  events.map((e) => `${e.t / 1000}s  ${e.line}`);

/* ───────── global scope: var and function become properties of window ───────── */

/** Runs code as a script in a hidden same-origin frame, so `window` is a real global object. */
export function runGlobal(code: string, win?: Window & { eval(s: string): unknown }): Run5 {
  const out: string[] = [];
  let frame: HTMLIFrameElement | undefined;
  try {
    let w = win;
    if (!w) {
      if (typeof document === "undefined") return { out };
      frame = document.createElement("iframe");
      frame.style.display = "none";
      document.body.appendChild(frame);
      w = frame.contentWindow as Window & { eval(s: string): unknown };
    }
    (w as unknown as { console: unknown }).console = makeConsole(out);
    w.eval(code);
    return { out };
  } catch (e) {
    const err = e as Error;
    return { out, error: `Uncaught ${err.name}: ${err.message}` };
  } finally {
    frame?.remove();
  }
}
