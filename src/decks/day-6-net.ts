import { ensureInnerText, format, makeConsole, scopedDocument } from "./day-5-run";

/**
 * Day 6 runtime. Ajax, cookies and errors all really run:
 *  - `runAjax` gives the code a faithful XMLHttpRequest that talks to a practice server, on a virtual
 *    clock, so a 3 s request takes no real time and works offline. The classroom server mimics
 *    jsonplaceholder.typicode.com, so the URLs students type are the real ones.
 *  - `CookieJar` is a real document.cookie: name=value pairs, expires, session cookies, deletion.
 */

/* ───────── the practice server ───────── */

export const HOST = "https://jsonplaceholder.typicode.com";

export const POSTS = [
  {
    userId: 1,
    id: 1,
    title: "sunt aut facere repellat",
    body: "quia et suscipit suscipit recusandae",
  },
  { userId: 1, id: 2, title: "qui est esse", body: "est rerum tempore vitae sequi sint" },
  { userId: 1, id: 3, title: "ea molestias quasi", body: "et iusto sed quo iure voluptatem" },
  { userId: 2, id: 4, title: "eum et est occaecati", body: "ullam et saepe reiciendis voluptatem" },
  { userId: 2, id: 5, title: "nesciunt quas odio", body: "repudiandae veniam quaerat sunt sed" },
  { userId: 2, id: 6, title: "dolorem eum magni", body: "ut aspernatur corporis harum nihil" },
];

export const USER = {
  id: 1,
  name: "Leanne Graham",
  email: "leanne@example.com",
  city: "Gwenborough",
};

export interface Reply {
  status: number;
  statusText: string;
  body: string;
  delay: number;
}
export type Served = Reply | { network: true; delay: number };

export function serve(method: string, rawUrl: string, sent?: unknown): Served {
  const m = method.toUpperCase();
  const path = rawUrl.startsWith(HOST) ? rawUrl.slice(HOST.length) : rawUrl;
  const json = (status: number, statusText: string, data: unknown, delay: number): Reply => ({
    status,
    statusText,
    body: JSON.stringify(data),
    delay,
  });
  if (!rawUrl.startsWith(HOST) && rawUrl.startsWith("http")) return { network: true, delay: 600 };
  if (path === "/posts" && m === "GET") return json(200, "OK", POSTS, 800);
  if (path === "/posts" && m === "POST") {
    let data: Record<string, unknown> = {};
    try {
      data = JSON.parse(String(sent ?? "{}")) as Record<string, unknown>;
    } catch {
      return json(400, "Bad Request", {}, 300);
    }
    return json(201, "Created", { ...data, id: POSTS.length + 1 }, 600);
  }
  const one = /^\/posts\/(\d+)$/.exec(path);
  if (one && m === "GET") {
    const p = POSTS.find((x) => x.id === Number(one[1]));
    return p ? json(200, "OK", p, 500) : json(404, "Not Found", {}, 400);
  }
  if (path === "/users/1" && m === "GET") return json(200, "OK", USER, 500);
  if (path === "/slow") return json(200, "OK", { ok: true }, 3000);
  if (path === "/broken")
    return { status: 500, statusText: "Internal Server Error", body: "", delay: 500 };
  if (path === "/page") {
    return { status: 200, statusText: "OK", body: "<html>Not JSON</html>", delay: 400 };
  }
  if (path === "/offline") return { network: true, delay: 700 };
  return json(404, "Not Found", {}, 300);
}

/* ───────── virtual clock + timeline ───────── */

export type NetKind = "log" | "state" | "request" | "response" | "error" | "uncaught" | "timer";
export interface NetEvent {
  t: number;
  kind: NetKind;
  text: string;
  /** Which XHR object (1, 2, …) the event belongs to. */
  xhr?: number;
}

export interface AjaxRun {
  events: NetEvent[];
  /** console.log lines only, in order. */
  logs: string[];
  /** An error thrown by the main script (callbacks are reported as `uncaught` events). */
  error?: string;
  /** Milliseconds of virtual time the whole program took. */
  end: number;
}

const STATE_NAME = ["UNSENT", "OPENED", "HEADERS_RECEIVED", "LOADING", "DONE"] as const;
export const stateName = (n: number) => STATE_NAME[n] ?? String(n);

const errText = (e: unknown) => {
  const err = e as Error;
  return `Uncaught ${err.name}: ${err.message}`;
};

type Handler = ((this: unknown, ev?: unknown) => void) | null;

/** `until` stops the virtual clock at that time (ms): later events have not happened yet. */
export function runAjax(code: string, root?: Element | null, until = Infinity): AjaxRun {
  ensureInnerText();
  const events: NetEvent[] = [];
  const logs: string[] = [];
  let now = 0;
  let seq = 0;
  const queue: { at: number; seq: number; fn: () => void }[] = [];
  const later = (ms: number, fn: () => void) => {
    queue.push({ at: now + Math.max(0, ms), seq: seq++, fn });
  };
  const push = (kind: NetKind, text: string, xhr?: number) =>
    events.push({ t: now, kind, text, ...(xhr ? { xhr } : {}) });

  const console_ = {
    log: (...a: unknown[]) => {
      const line = a.map(format).join(" ");
      logs.push(line);
      push("log", line);
    },
  };

  let nextXhr = 1;
  class MockXHR {
    readyState = 0;
    status = 0;
    statusText = "";
    responseText = "";
    response: unknown = "";
    responseType = "";
    onreadystatechange: Handler = null;
    onload: Handler = null;
    onerror: Handler = null;
    private id = nextXhr++;
    private method = "";
    private url = "";

    private set(n: number) {
      this.readyState = n;
      push("state", `readyState ${n} · ${stateName(n)}`, this.id);
      this.onreadystatechange?.call(this);
    }
    open(method: string, url: string) {
      this.method = method;
      this.url = String(url);
      push("request", `open("${method}", "${this.url.replace(HOST, "")}")`, this.id);
      this.set(1);
    }
    send(body?: unknown) {
      if (this.readyState !== 1) {
        throw new DOMException(
          "Failed to execute 'send' on 'XMLHttpRequest': The object's state must be OPENED.",
          "InvalidStateError",
        );
      }
      push("request", `send() → ${this.method} ${this.url.replace(HOST, "")}`, this.id);
      const r = serve(this.method, this.url, body);
      if ("network" in r) {
        later(r.delay, () => {
          this.status = 0;
          this.readyState = 4;
          push("error", "network error: no response", this.id);
          this.onreadystatechange?.call(this);
          this.onerror?.call(this);
        });
        return;
      }
      later(Math.round(r.delay * 0.6), () => {
        this.status = r.status;
        this.statusText = r.statusText;
        push("response", `${r.status} ${r.statusText}`, this.id);
        this.set(2);
      });
      later(Math.round(r.delay * 0.8), () => this.set(3));
      later(r.delay, () => {
        this.responseText = r.body;
        if (this.responseType === "json") {
          try {
            this.response = JSON.parse(r.body);
          } catch {
            this.response = null;
          }
        } else this.response = r.body;
        this.set(4);
        this.onload?.call(this);
      });
    }
  }

  const doc = root ? scopedDocument(root) : {};
  const setTimeout_ = (fn: () => void, ms = 0) => {
    push("timer", `setTimeout(…, ${ms}) registered`);
    later(ms, () => {
      push("timer", "timer fired");
      fn();
    });
    return seq;
  };

  let error: string | undefined;
  try {
    new Function("XMLHttpRequest", "console", "document", "setTimeout", code)(
      MockXHR,
      console_,
      doc,
      setTimeout_,
    );
  } catch (e) {
    error = errText(e);
    push("uncaught", error);
  }
  let guard = 0;
  while (queue.length > 0 && guard++ < 400) {
    queue.sort((a, b) => a.at - b.at || a.seq - b.seq);
    const job = queue.shift()!;
    if (job.at > until) break;
    now = job.at;
    try {
      job.fn();
    } catch (e) {
      push("uncaught", errText(e));
    }
  }
  return {
    events,
    logs,
    ...(error ? { error } : {}),
    end: until === Infinity ? now : Math.min(now, until),
  };
}

/** Same as `runAjax`, on a fresh detached page. Needs a DOM (browser or jsdom). */
export function runAjaxOnPage(
  code: string,
  html: string,
  until = Infinity,
): { run: AjaxRun; root: HTMLElement } {
  const root = document.createElement("div");
  root.innerHTML = html;
  return { run: runAjax(code, root, until), root };
}

export const timeLines = (events: readonly NetEvent[], kinds: readonly NetKind[] = ["log"]) =>
  events.filter((e) => kinds.includes(e.kind)).map((e) => `${(e.t / 1000).toFixed(1)}s  ${e.text}`);

/* ───────── cookies ───────── */

/** The moment every cookie demo starts at: Wed 23 Dec 2026, 12:00 UTC. */
export const T0 = Date.UTC(2026, 11, 23, 12, 0, 0);
export const DAY = 86_400_000;

export interface CookieRow {
  name: string;
  value: string;
  /** Epoch ms, or null for a session cookie. */
  expires: number | null;
}

export class CookieJar {
  now = T0;
  private rows: CookieRow[] = [];

  /** `document.cookie = "…"`. */
  set(str: string): void {
    const [pair, ...attrs] = str.split(";");
    const eq = (pair ?? "").indexOf("=");
    if (eq < 0) return;
    const name = (pair ?? "").slice(0, eq).trim();
    const value = (pair ?? "").slice(eq + 1).trim();
    if (!name) return;
    let expires: number | null = null;
    for (const a of attrs) {
      const i = a.indexOf("=");
      if (i < 0) continue;
      if (a.slice(0, i).trim().toLowerCase() === "expires") {
        const t = Date.parse(a.slice(i + 1).trim());
        if (!Number.isNaN(t)) expires = t;
      }
    }
    this.rows = this.rows.filter((r) => r.name !== name);
    if (expires !== null && expires <= this.now) return;
    this.rows.push({ name, value, expires });
  }

  private alive(): CookieRow[] {
    return this.rows.filter((r) => r.expires === null || r.expires > this.now);
  }

  /** `document.cookie`. */
  get(): string {
    return this.alive()
      .map((r) => `${r.name}=${r.value}`)
      .join("; ");
  }

  list(): CookieRow[] {
    return this.alive().map((r) => ({ ...r }));
  }

  /** The browser is closed and reopened: session cookies go. */
  closeBrowser(): void {
    this.rows = this.rows.filter((r) => r.expires !== null);
  }

  advanceDays(n: number): void {
    this.now += n * DAY;
  }
}

/** Date that starts at the jar's "now" (so `new Date()` in a demo is the same everywhere). */
function dateFor(jar: CookieJar): DateConstructor {
  class JarDate extends Date {
    constructor(...a: unknown[]) {
      if (a.length === 0) super(jar.now);
      else super(...(a as [number]));
    }
    static override now() {
      return jar.now;
    }
  }
  return JarDate as unknown as DateConstructor;
}

export interface CookieRun {
  out: string[];
  error?: string;
}

export function runCookies(code: string, jar: CookieJar): CookieRun {
  const out: string[] = [];
  const document = {
    get cookie() {
      return jar.get();
    },
    set cookie(v: string) {
      jar.set(String(v));
    },
  };
  try {
    new Function("document", "console", "Date", code)(document, makeConsole(out), dateFor(jar));
  } catch (e) {
    return { out, error: errText(e) };
  }
  return { out };
}
