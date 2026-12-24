import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Code } from "../presentation/lesson-kit";
import { Btn, Choice, CodeEditor, CodeView, Seg, StepBar, Terminal } from "./day-1-ui";
import { show } from "./day-2-run";
import { Walk, type Frame } from "./day-2-walk";
import { useAfterMount } from "./day-5-live";
import { DEMOS6, run6, runDemo, type Demo6Id, type Out6 } from "./day-6-data";
import {
  CookieJar,
  DAY,
  HOST,
  T0,
  runAjax,
  runAjaxOnPage,
  runCookies,
  serve,
  stateName,
  type NetEvent,
} from "./day-6-net";
import "./day-6.css";

const EMPTY: Out6 = { lines: [] };
/** `0.8s  text` → `text` (the time prefix is only for the output panel). */
export const plain = (lines: readonly string[]) => lines.map((l) => l.replace(/^\d+\.\ds {2}/, ""));

/* ───────── a verified code panel ───────── */

export function Live6({
  id,
  size = "sm",
  label,
  hideOut = false,
  outLabel,
  wrap = false,
  xs = false,
}: {
  id: Demo6Id;
  size?: "sm" | "md" | "lg";
  label?: string;
  hideOut?: boolean;
  outLabel?: string;
  wrap?: boolean;
  /** Smaller code, for programs of about 12 lines or more. */
  xs?: boolean;
}) {
  const d = DEMOS6[id];
  const r = useAfterMount(() => run6(id), EMPTY, [id]);
  const lines = r.error ? [...r.lines, `✖ ${r.error}`] : r.lines;
  const timed = d.kind === "ajax";
  const code = (
    <Code
      code={d.code}
      size={size}
      {...(label ? { label } : {})}
      {...(!hideOut && lines.length
        ? { out: lines, outLabel: outLabel ?? (timed ? "Output · virtual time" : "Output") }
        : {})}
    />
  );
  const inner = wrap ? <div className="ls-wrapout">{code}</div> : code;
  return xs ? <div className="d6-xs">{inner}</div> : inner;
}

/** Shrinks any `Code` panel inside it (for longer listings). */
export function Xs({ children }: { children: ReactNode }) {
  return <div className="d6-xs">{children}</div>;
}

/* ───────── a step-through driven by a real run (which lines ran, what was printed) ───────── */

function stmt(l: string): boolean {
  const t = l.trim();
  return (
    !!t &&
    !t.startsWith("//") &&
    !t.endsWith("{") &&
    !t.startsWith("}") &&
    !/^(try|else|finally)\b/.test(t)
  );
}

export interface Hit {
  line: number;
  outLen: number;
}

/** Runs the code with a probe before every statement, to learn which lines ran, in which order. */
export function traceRun(code: string): { hits: Hit[]; out: string[]; error?: string } {
  const hits: Hit[] = [];
  const out: string[] = [];
  const src = code
    .split("\n")
    .map((l, i) => {
      if (/^\s*\}\s*(catch\b.*|finally)\s*\{\s*$/.test(l)) return `${l} __h(${i + 1});`;
      return stmt(l) ? `__h(${i + 1});${l}` : l;
    })
    .join("\n");
  const console_ = { log: (...a: unknown[]) => void out.push(a.map((x) => show(x)).join(" ")) };
  let error: string | undefined;
  try {
    new Function("console", "__h", src)(console_, (line: number) =>
      hits.push({ line, outLen: out.length }),
    );
  } catch (e) {
    const err = e as Error;
    error = `Uncaught ${err.name}: ${err.message}`;
  }
  return { hits, out, ...(error ? { error } : {}) };
}

export function TraceWalk({
  id,
  notes = {},
  size = "sm",
}: {
  id: Demo6Id;
  /** 1-based line → what to say when it runs. */
  notes?: Record<number, string>;
  size?: "sm" | "md";
}) {
  const code = DEMOS6[id].code;
  const t = useMemo(() => traceRun(code), [code]);
  const lines = code.split("\n");
  const ran = new Set(t.hits.map((h) => h.line));
  const never = lines.map((l, i) => (stmt(l) && !ran.has(i + 1) ? i + 1 : 0)).filter(Boolean);
  const frames: Frame[] = t.hits.map((h, k) => {
    const next = t.hits[k + 1];
    const outLen = next ? next.outLen : t.out.length;
    const nextIsCatch = next ? /catch/.test(lines[next.line - 1] ?? "") : false;
    const threw = nextIsCatch || (!next && !!t.error);
    const last = !next;
    return {
      line: h.line,
      note: notes[h.line] ?? `Line ${h.line} runs.`,
      view: (
        <div className="d6-trace">
          <Terminal
            lines={t.out.slice(0, outLen)}
            error={last && t.error ? t.error : undefined}
            empty="nothing printed yet"
          />
          {threw && <div className="d6-badge is-bad">💥 an error is thrown on this line</div>}
          {last && never.length > 0 && (
            <div className="d6-badge">
              Never ran: line{never.length > 1 ? "s" : ""} {never.join(", ")}
            </div>
          )}
        </div>
      ),
    };
  });
  const walk = <Walk code={code} frames={frames} />;
  return lines.length >= 9 ? <div className="d3-xs">{walk}</div> : walk;
}

/* ───────── the virtual clock lab: run code, then scrub through time ───────── */

export interface LabVariant {
  id: string;
  label: string;
  code: string;
  html?: string;
}

const KIND_ICON: Record<NetEvent["kind"], string> = {
  log: "›",
  state: "◐",
  request: "↗",
  response: "↙",
  error: "✖",
  uncaught: "✖",
  timer: "⏱",
};

function EventList({ events, t }: { events: readonly NetEvent[]; t: number }) {
  return (
    <div className="d6-events" role="list">
      {events.length === 0 && <span className="d6-dim">nothing happened</span>}
      {events.map((e, i) => (
        <div
          key={i}
          className={`d6-ev is-${e.kind} ${e.t <= t ? "" : "is-future"}`}
          role="listitem"
        >
          <span className="d6-ev-t">{(e.t / 1000).toFixed(1)}s</span>
          <span className="d6-ev-i">{KIND_ICON[e.kind]}</span>
          <span>{e.text}</span>
        </div>
      ))}
    </div>
  );
}

export function AjaxLab({
  variants,
  pageLabel = "The page",
  showEvents = true,
  codeWidth = 820,
}: {
  variants: readonly LabVariant[];
  pageLabel?: string;
  showEvents?: boolean;
  codeWidth?: number;
}) {
  const [vi, setVi] = useState(0);
  const v = variants[Math.min(vi, variants.length - 1)] as LabVariant;
  const [codes, setCodes] = useState<Record<string, string>>(() =>
    Object.fromEntries(variants.map((x) => [x.id, x.code])),
  );
  const code = codes[v.id] ?? v.code;
  const [applied, setApplied] = useState(code);
  const [T, setT] = useState(Infinity);
  const [playing, setPlaying] = useState(false);
  const full = useAfterMount(
    () => (v.html !== undefined ? runAjaxOnPage(applied, v.html).run : runAjax(applied, null)),
    null,
    [applied, v.html],
  );
  const end = full?.end ?? 0;
  const t = Math.min(T, end);
  const at = useAfterMount(
    () => (v.html !== undefined ? runAjaxOnPage(applied, v.html, t) : null),
    null,
    [applied, t, v.html],
  );
  useEffect(() => {
    if (!playing) return;
    if (t >= end) {
      setPlaying(false);
      return;
    }
    const h = setTimeout(() => setT(Math.min(end, t + Math.max(50, end / 60))), 50);
    return () => clearTimeout(h);
  }, [playing, t, end]);

  const logs = (full?.events ?? []).filter((e) => e.kind === "log" && e.t <= t).map((e) => e.text);
  const bad = (full?.events ?? []).filter((e) => e.kind === "uncaught" && e.t <= t);
  const run = () => {
    setApplied(code);
    setT(0);
    setPlaying(true);
  };
  const pick = (id: string) => {
    const i = variants.findIndex((x) => x.id === id);
    const nv = variants[i] as LabVariant;
    setVi(i);
    setApplied(codes[nv.id] ?? nv.code);
    setT(Infinity);
    setPlaying(false);
  };

  return (
    <div className="d6-lab">
      <div className="d6-lab-code" style={{ width: codeWidth }}>
        {variants.length > 1 && (
          <Seg
            label="example"
            value={v.id}
            onChange={pick}
            options={variants.map((x) => ({ id: x.id, label: x.label }))}
          />
        )}
        <div className="d3-xs d6-editor">
          <CodeEditor
            value={code}
            size="sm"
            label="JavaScript · edit and run"
            onChange={(s) => setCodes({ ...codes, [v.id]: s })}
          />
        </div>
        <div className="d2-row">
          <Btn primary onClick={run}>
            ▶ Run
          </Btn>
          <Btn
            onClick={() => {
              setCodes({ ...codes, [v.id]: v.code });
              setApplied(v.code);
              setT(Infinity);
              setPlaying(false);
            }}
          >
            Reset
          </Btn>
        </div>
      </div>
      <div className="d6-lab-side">
        <div className="d6-clock">
          <span className="d1-cap">Virtual clock</span>
          <input
            type="range"
            min={0}
            max={Math.max(end, 1)}
            step={10}
            value={t}
            aria-label="Time in milliseconds"
            onChange={(e) => {
              setPlaying(false);
              setT(Number(e.target.value));
            }}
          />
          <b>{(t / 1000).toFixed(2)}s</b>
          <Btn
            onClick={() => {
              if (t >= end) setT(0);
              setPlaying((p) => !p);
            }}
          >
            {playing ? "Pause" : "Play"}
          </Btn>
        </div>
        {showEvents && <EventList events={full?.events ?? []} t={t} />}
        {at && v.html !== undefined && (
          <div className="d6-page">
            <span className="d1-cap">{pageLabel}</span>
            <div className="d6-page-body" dangerouslySetInnerHTML={{ __html: at.root.innerHTML }} />
          </div>
        )}
        <Terminal
          lines={logs}
          error={bad.at(-1)?.text}
          title={`Console at ${(t / 1000).toFixed(1)}s`}
          empty="nothing printed yet"
        />
      </div>
    </div>
  );
}

/* ───────── how one XMLHttpRequest lives: a scripted scene driven by the real run ───────── */

const XHR_CODE = DEMOS6["xhr-basic"].code;

interface Scene {
  line: number;
  note: string;
  rs: number;
  status: number;
  wire: "none" | "request" | "response";
  server: string;
  response: boolean;
  handler: boolean;
  t: number;
}

function XhrCard({ s }: { s: Scene }) {
  const name = s.rs === 0 && s.line === 1 ? "UNSENT" : stateName(s.rs);
  return (
    <div className="d6-xhr">
      <div className="d6-col-head">xhr object</div>
      <div className="d6-field">
        <span>readyState</span>
        <b className={`d6-rs rs-${s.rs}`}>
          {s.rs} · {name}
        </b>
      </div>
      <div className="d6-field">
        <span>status</span>
        <b>{s.status}</b>
      </div>
      <div className="d6-field">
        <span>response</span>
        <b>{s.response ? '"[{…}, {…}, …]"' : '""'}</b>
      </div>
    </div>
  );
}

function SceneView({ s }: { s: Scene }) {
  return (
    <div className="d6-scene">
      <div className="d6-side">
        <div className="d6-col-head">Browser · your JavaScript</div>
        <XhrCard s={s} />
        <div className={`d6-handler ${s.handler ? "is-on" : ""}`}>onreadystatechange runs</div>
      </div>
      <div className="d6-wire">
        <div className={`d6-packet req ${s.wire === "request" ? "is-on" : ""}`}>GET /posts →</div>
        <div className={`d6-packet res ${s.wire === "response" ? "is-on" : ""}`}>
          ← {s.status || 200} OK + JSON
        </div>
        <span className="d6-time">t = {(s.t / 1000).toFixed(1)}s</span>
      </div>
      <div className="d6-side d6-server">
        <div className="d6-col-head">Server</div>
        <div className="d6-srv">{s.server}</div>
      </div>
    </div>
  );
}

export function XhrWalk() {
  const ev = useMemo(() => runAjax(XHR_CODE).events.filter((e) => e.kind === "state"), []);
  const at = (n: number) => ev.find((e) => e.text.startsWith(`readyState ${n}`))?.t ?? 0;
  const base = {
    status: 0,
    wire: "none",
    response: false,
    handler: false,
    t: 0,
    server: "waiting for a request",
  } as const;
  const scenes: Scene[] = [
    {
      ...base,
      line: 1,
      rs: 0,
      note: "new XMLHttpRequest() creates the request object. Nothing is sent yet: readyState is 0.",
    },
    {
      ...base,
      line: 2,
      rs: 1,
      note: 'open("GET", url) only configures the request: which method, which address. readyState is now 1.',
    },
    {
      ...base,
      line: 3,
      rs: 1,
      wire: "request",
      server: "request received, looking up posts…",
      note: "send() puts the request on the network. JavaScript does NOT wait for the answer: the next line runs at once.",
    },
    {
      ...base,
      line: 5,
      rs: 1,
      wire: "request",
      server: "working…",
      note: "We register onreadystatechange now. The script is finished, the browser stays free, and the request is still travelling.",
    },
    {
      ...base,
      line: 6,
      rs: 2,
      status: 200,
      wire: "response",
      t: at(2),
      server: "answer on its way: 200 OK",
      handler: true,
      note: "Headers arrived (readyState 2, status 200). The handler runs, but readyState is not 4, so the if is false.",
    },
    {
      ...base,
      line: 6,
      rs: 3,
      status: 200,
      wire: "response",
      t: at(3),
      server: "sending the body…",
      handler: true,
      note: "The body is downloading (readyState 3). The handler runs again, still not 4.",
    },
    {
      ...base,
      line: 6,
      rs: 4,
      status: 200,
      response: true,
      wire: "response",
      t: at(4),
      server: "done",
      handler: true,
      note: "readyState 4 = DONE. The whole response is here, so the first if is true.",
    },
    {
      ...base,
      line: 7,
      rs: 4,
      status: 200,
      response: true,
      t: at(4),
      server: "done",
      handler: true,
      note: "status 200 means the server says OK, so the second if is true too.",
    },
    {
      ...base,
      line: 8,
      rs: 4,
      status: 200,
      response: true,
      t: at(4),
      server: "done",
      handler: true,
      note: "JSON.parse turns the response text into real JavaScript objects. Now we can use the data.",
    },
  ];
  const frames: Frame[] = scenes.map((s) => ({
    line: s.line,
    note: s.note,
    view: <SceneView s={s} />,
  }));
  return (
    <div className="d3-xs">
      <Walk code={XHR_CODE} frames={frames} />
    </div>
  );
}

/* ───────── JSON ───────── */

const JSON_PRESETS: { id: string; label: string; text: string }[] = [
  {
    id: "ok",
    label: "Valid",
    text: '{ "id": 1, "name": "ali", "tags": ["a", "b"], "vip": true, "boss": null }',
  },
  { id: "single", label: "Single quotes", text: "{ 'name': 'ali' }" },
  { id: "unquoted", label: "Unquoted key", text: '{ name: "ali" }' },
  { id: "comma", label: "Trailing comma", text: '{ "name": "ali", }' },
  { id: "undef", label: "undefined", text: '{ "name": undefined }' },
  { id: "comment", label: "Comment", text: '{ "name": "ali" // the student\n}' },
];

export function JsonLab() {
  const [pid, setPid] = useState("ok");
  const [text, setText] = useState(JSON_PRESETS[0]!.text);
  const res = useMemo(() => {
    try {
      const v: unknown = JSON.parse(text);
      return { ok: true as const, value: v };
    } catch (e) {
      return { ok: false as const, msg: `${(e as Error).name}: ${(e as Error).message}` };
    }
  }, [text]);
  return (
    <div className="d2-col" style={{ gap: 14 }}>
      <Seg
        label="example"
        value={pid}
        onChange={(id) => {
          setPid(id);
          setText(JSON_PRESETS.find((p) => p.id === id)!.text);
        }}
        options={JSON_PRESETS.map((p) => ({ id: p.id, label: p.label }))}
      />
      <CodeEditor value={text} onChange={setText} size="md" label="JSON text · edit me" />
      <div className={`d6-verdict ${res.ok ? "is-ok" : "is-bad"}`}>
        {res.ok ? (
          <>
            <b>✓ Valid JSON</b>
            <code>JSON.parse → {show(res.value, false)}</code>
          </>
        ) : (
          <>
            <b>✖ Not valid JSON</b>
            <code>{res.msg}</code>
          </>
        )}
      </div>
    </div>
  );
}

const PEOPLE = [
  { id: 1, name: "ali", salary: 20000 },
  { id: 2, name: "mohamed", salary: 30000 },
];

export function toXml(list: typeof PEOPLE): string {
  const items = list
    .map(
      (p) =>
        `  <employee>\n    <id>${p.id}</id>\n    <name>${p.name}</name>\n    <salary>${p.salary}</salary>\n  </employee>`,
    )
    .join("\n");
  return `<employees>\n${items}\n</employees>`;
}

export function JsonXml() {
  const [n, setN] = useState<"1" | "2">("1");
  const list = PEOPLE.slice(0, Number(n));
  const xml = toXml(list);
  const json = JSON.stringify(list, null, 2);
  const compact = JSON.stringify(list);
  const xmlCompact = xml.replace(/\n\s*/g, "");
  return (
    <div className="d2-col" style={{ gap: 14 }}>
      <Seg
        label="records"
        value={n}
        onChange={setN}
        options={[
          { id: "1", label: "1 employee" },
          { id: "2", label: "2 employees" },
        ]}
      />
      <div className="d2-row" style={{ alignItems: "stretch", flexWrap: "nowrap", gap: 24 }}>
        <div className="d2-grow">
          <Code size="sm" label="XML" code={xml} />
        </div>
        <div className="d2-grow">
          <Code size="sm" label="JSON" code={json} />
        </div>
      </div>
      <div className="d6-sizes">
        <div>
          <span className="d1-cap">XML, no spaces</span>
          <b>{xmlCompact.length}</b> characters
        </div>
        <div>
          <span className="d1-cap">JSON, no spaces</span>
          <b>{compact.length}</b> characters
        </div>
        <div>
          <span className="d1-cap">JSON is</span>
          <b>{Math.round((1 - compact.length / xmlCompact.length) * 100)}%</b> shorter
        </div>
      </div>
    </div>
  );
}

/* ───────── the API explorer: pick a request, see the server's answer ───────── */

interface Endpoint {
  id: string;
  label: string;
  method: string;
  url: string;
  body?: string;
}
const ENDPOINTS: Endpoint[] = [
  { id: "list", label: "All posts", method: "GET", url: `${HOST}/posts` },
  { id: "one", label: "One post", method: "GET", url: `${HOST}/posts/2` },
  { id: "user", label: "One user", method: "GET", url: `${HOST}/users/1` },
  {
    id: "create",
    label: "Create a post",
    method: "POST",
    url: `${HOST}/posts`,
    body: '{"title":"Hello","userId":1}',
  },
  { id: "missing", label: "A post that is not there", method: "GET", url: `${HOST}/posts/99` },
  { id: "broken", label: "A broken server", method: "GET", url: `${HOST}/broken` },
  { id: "offline", label: "No network", method: "GET", url: `${HOST}/offline` },
];

export function statusClass(s: number): string {
  return s >= 500 ? "is-bad" : s >= 400 ? "is-warn" : s >= 200 && s < 300 ? "is-ok" : "";
}

export function ApiExplorer() {
  const [id, setId] = useState("list");
  const e = ENDPOINTS.find((x) => x.id === id)!;
  const r = serve(e.method, e.url, e.body);
  const body =
    "network" in r ? "" : r.body ? JSON.stringify(JSON.parse(r.body), null, 2) : "(empty body)";
  const lines = body.split("\n");
  const shown = lines.length > 14 ? [...lines.slice(0, 13), "  … (more)"] : lines;
  return (
    <div className="d6-api">
      <div className="d6-api-list">
        {ENDPOINTS.map((x) => (
          <Choice key={x.id} on={x.id === id} onClick={() => setId(x.id)}>
            <b className="d6-method">{x.method}</b> {x.label}
          </Choice>
        ))}
      </div>
      <div className="d2-col" style={{ gap: 12 }}>
        <div className="d6-req">
          <span className="d1-cap">Request</span>
          <code>
            <b>{e.method}</b> {e.url}
          </code>
          {e.body && <code>body: {e.body}</code>}
        </div>
        <div className="d6-req">
          <span className="d1-cap">Response</span>
          {"network" in r ? (
            <code className="d6-status is-bad">
              No response at all: the request never reached a server
            </code>
          ) : (
            <>
              <code className={`d6-status ${statusClass(r.status)}`}>
                {r.status} {r.statusText} · {r.delay} ms
              </code>
              <pre className="d6-json">{shown.join("\n")}</pre>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

/* ───────── cookies ───────── */

const fmtDay = (ms: number) =>
  new Date(ms).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });

export function CookieLab({ variants }: { variants: readonly LabVariant[] }) {
  const [vi, setVi] = useState(0);
  const v = variants[vi] as LabVariant;
  const jar = useRef(new CookieJar());
  const [, force] = useState(0);
  const [codes, setCodes] = useState<Record<string, string>>(() =>
    Object.fromEntries(variants.map((x) => [x.id, x.code])),
  );
  const [out, setOut] = useState<Out6>(EMPTY);
  const [note, setNote] = useState("");
  const code = codes[v.id] ?? v.code;
  const tick = () => force((n) => n + 1);
  const apply = (src: string, fresh = false) => {
    if (fresh) jar.current = new CookieJar();
    const r = runCookies(src, jar.current);
    setOut({ lines: r.out, error: r.error });
    setNote("");
    tick();
  };
  useEffect(() => {
    apply(v.code, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [vi]);
  const rows = jar.current.list();
  const day = Math.round((jar.current.now - T0) / DAY);
  return (
    <div className="d6-lab">
      <div className="d6-lab-code" style={{ width: 800 }}>
        {variants.length > 1 && (
          <Seg
            label="example"
            value={v.id}
            onChange={(id) => setVi(variants.findIndex((x) => x.id === id))}
            options={variants.map((x) => ({ id: x.id, label: x.label }))}
          />
        )}
        <div className="d3-xs d6-editor">
          <CodeEditor
            value={code}
            size="sm"
            label="JavaScript · edit and run"
            onChange={(s) => setCodes({ ...codes, [v.id]: s })}
          />
        </div>
        <div className="d2-row">
          <Btn primary onClick={() => apply(code)}>
            ▶ Run
          </Btn>
          <Btn onClick={() => (setCodes({ ...codes, [v.id]: v.code }), apply(v.code, true))}>
            Reset all
          </Btn>
        </div>
        <Terminal lines={out.lines} error={out.error} empty="run the code" />
      </div>
      <div className="d6-lab-side">
        <div className="d6-jar">
          <div className="d6-col-head">Cookies stored by the browser · day {day}</div>
          <div className="d6-jar-row is-head">
            <span>name</span>
            <span>value</span>
            <span>lives until</span>
          </div>
          {rows.length === 0 && <div className="d6-dim d6-jar-empty">the jar is empty</div>}
          {rows.map((r) => (
            <div
              key={r.name}
              className={`d6-jar-row ${r.expires === null ? "is-session" : "is-persist"}`}
            >
              <code>{r.name}</code>
              <code>{r.value}</code>
              <span>{r.expires === null ? "closing the browser" : fmtDay(r.expires)}</span>
            </div>
          ))}
        </div>
        <div className="d6-readback">
          <span className="d1-cap">document.cookie reads</span>
          <code>"{jar.current.get()}"</code>
        </div>
        <div className="d2-row">
          <Btn
            onClick={() => {
              jar.current.closeBrowser();
              setNote("Browser closed and reopened: session cookies are gone.");
              tick();
            }}
          >
            Close and reopen browser
          </Btn>
          <Btn
            onClick={() => {
              jar.current.advanceDays(1);
              setNote("");
              tick();
            }}
          >
            +1 day
          </Btn>
          <Btn
            onClick={() => {
              jar.current.advanceDays(30);
              setNote("");
              tick();
            }}
          >
            +30 days
          </Btn>
        </div>
        {note && <p className="d1-note">{note}</p>}
      </div>
    </div>
  );
}

/** Step through reading a value out of document.cookie, piece by piece. */
export function CookieSplit() {
  const [fix, setFix] = useState(false);
  const [i, setI] = useState(0);
  const str = "theme=dark; favLang=en";
  const sep = fix ? "; " : ";";
  const parts = str.split(sep);
  const kv = (parts[1] ?? "").split("=");
  const vis = (s: string) => s.replace(/ /g, "␣");
  const steps: { code: string; view: ReactNode; note: string }[] = [
    {
      code: "document.cookie",
      view: <code className="d6-big">"{vis(str)}"</code>,
      note: "Reading document.cookie gives ONE string with every cookie in it, joined by a semicolon and a space.",
    },
    {
      code: `document.cookie.split("${sep}")`,
      view: (
        <div className="d6-chips">
          {parts.map((p, k) => (
            <span key={k} className="d6-chip">
              <small>[{k}]</small>
              <code>"{vis(p)}"</code>
            </span>
          ))}
        </div>
      ),
      note: fix
        ? 'split("; ") cuts on the semicolon AND the space, so the pieces are clean.'
        : 'split(";") cuts on the semicolon only. The space stays: piece [1] starts with a space (shown as ␣).',
    },
    {
      code: `…split("${sep}")[1]`,
      view: <code className="d6-big">"{vis(parts[1] ?? "")}"</code>,
      note: "Index 1 is the second cookie. The order is the order the cookies were stored, so counting on a position is fragile.",
    },
    {
      code: `…[1].split("=")`,
      view: (
        <div className="d6-chips">
          {kv.map((p, k) => (
            <span key={k} className="d6-chip">
              <small>[{k}]</small>
              <code>"{vis(p)}"</code>
            </span>
          ))}
        </div>
      ),
      note: 'Splitting on "=" separates the name (index 0) from the value (index 1).',
    },
    {
      code: `…[1].split("=")[1]`,
      view: <code className="d6-big is-good">"{kv[1]}"</code>,
      note: "The value of favLang. The name had a leading space, but we only wanted the value, so it did not matter this time.",
    },
  ];
  const s = steps[Math.min(i, steps.length - 1)]!;
  return (
    <div className="d2-col" style={{ gap: 14 }}>
      <Seg
        label="separator"
        value={fix ? "fix" : "raw"}
        onChange={(m) => {
          setFix(m === "fix");
          setI(Math.min(i, 4));
        }}
        options={[
          { id: "raw", label: 'split(";")  as in the lecture' },
          { id: "fix", label: 'split("; ")  cleaner' },
        ]}
      />
      <div className="d6-expr">
        <span className="d1-cap">Expression so far</span>
        <code>{s.code}</code>
      </div>
      <div className="d2-stage" key={`${i}${fix}`}>
        {s.view}
      </div>
      <p className="d1-note">{s.note}</p>
      <StepBar index={i} last={steps.length - 1} onIndex={setI} autoMs={2800} />
    </div>
  );
}

/* ───────── predict, then reveal what really happens ───────── */

export function Predict6({ id, options, why }: { id: Demo6Id; options: string[]; why: string }) {
  const [pick, setPick] = useState<string | null>(null);
  const d = DEMOS6[id];
  const r = useAfterMount(() => runDemo(d), EMPTY, [id]);
  const real = plain(r.lines).join(" · ");
  return (
    <div className="d2-row" style={{ gap: 32, alignItems: "stretch", flexWrap: "nowrap" }}>
      <div className="d2-grow">
        <Code size="md" code={d.code} />
      </div>
      <div className="d2-col" style={{ width: 640 }}>
        <span className="d1-cap">What does the console print, in order?</span>
        {options.map((o) => (
          <Choice
            key={o}
            on={pick === o}
            disabled={pick !== null}
            {...(pick !== null
              ? { tone: o === real ? ("good" as const) : pick === o ? ("bad" as const) : undefined }
              : {})}
            onClick={() => setPick(o)}
          >
            <code>{o}</code>
          </Choice>
        ))}
        {pick !== null && (
          <div className="d5-answer">
            <b>{pick === real ? "Correct!" : `Not quite: it prints ${real}.`}</b>
            <p>{why}</p>
          </div>
        )}
      </div>
    </div>
  );
}

export { CodeView };

/* ───────── request and response, one step at a time ───────── */

interface Leg {
  title: string;
  dir: "none" | "right" | "left";
  browser: string[];
  server: string[];
  note: string;
}

const LEGS: Leg[] = [
  {
    title: "1 · The client decides",
    dir: "none",
    browser: ["JavaScript runs", "xhr.send()"],
    server: ["idle"],
    note: "Some code on the page needs data it does not have. The browser is the client: the one who asks.",
  },
  {
    title: "2 · The request travels",
    dir: "right",
    browser: ["waiting…"],
    server: ["GET /posts/1", "Host: jsonplaceholder.typicode.com", "Cookie: theme=dark"],
    note: "A request = method + URL + headers (+ a body for POST). Cookies for that site travel inside the headers.",
  },
  {
    title: "3 · The server works",
    dir: "none",
    browser: ["still waiting, but the page stays usable"],
    server: ["finds post 1", "builds the answer"],
    note: "The server does the work: it reads its database and prepares a response. The browser is not frozen.",
  },
  {
    title: "4 · The response travels back",
    dir: "left",
    browser: ["200 OK", "Content-Type: application/json", '{ "id": 1, "title": "…" }'],
    server: ["done"],
    note: "A response = status code + headers + a body. Here the body is JSON text.",
  },
  {
    title: "5 · The client uses the answer",
    dir: "none",
    browser: ["callback runs", "JSON.parse(…)", "page updated, no reload"],
    server: ["ready for the next request"],
    note: "Only now does your callback run. It parses the body and updates one part of the page.",
  },
];

export function ReqResWalk() {
  const [i, setI] = useState(0);
  const l = LEGS[i]!;
  return (
    <div className="d2-col" style={{ gap: 14 }}>
      <div className="d6-reqres">
        <div className="d6-rr-box">
          <div className="d6-col-head">Client · the browser</div>
          {l.browser.map((x) => (
            <code key={x}>{x}</code>
          ))}
        </div>
        <div className={`d6-rr-arrow is-${l.dir}`} aria-hidden="true">
          {l.dir === "right" ? "request ⟶" : l.dir === "left" ? "⟵ response" : "· · ·"}
        </div>
        <div className="d6-rr-box is-server">
          <div className="d6-col-head">Server</div>
          {l.server.map((x) => (
            <code key={x}>{x}</code>
          ))}
        </div>
      </div>
      <h3 className="d6-rr-title">{l.title}</h3>
      <p className="d1-note" key={i}>
        {l.note}
      </p>
      <StepBar index={i} last={LEGS.length - 1} onIndex={setI} autoMs={3200} />
    </div>
  );
}
