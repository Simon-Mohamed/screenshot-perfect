import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { CodeView, Seg, StepBar, Terminal, Btn } from "./day-1-ui";
import {
  AST_JSON,
  AST_SRC,
  AST_TOKENS,
  LOOKUPS,
  RUNTIME,
  SCOPE_TREE,
  S,
  W,
  type EC,
  type MFrame,
  type ScopeNode,
  type St,
} from "./day-4-data";
import "./day-2.css";
import "./day-4.css";

const split = (out: readonly string[]) => {
  const last = out[out.length - 1];
  return last && /^\w*Error: /.test(last)
    ? { lines: out.slice(0, -1), error: last }
    : { lines: [...out], error: undefined };
};

/* ───────────── the call-stack machine ───────────── */

function key(e: EC, i: number, depth: number) {
  return `${e.name}-${depth - i}`;
}

function EcCard({ ec, prev, top }: { ec: EC; prev: EC | undefined; top: boolean }) {
  return (
    <div className={`d4-ec is-${ec.kind} ${top ? "is-top" : ""}`}>
      <div className="d4-ec-head">
        {ec.name === "Global" ? "Global EC" : `${ec.name} EC`}
        {top && <i>running</i>}
      </div>
      <div className="d4-ec-vars">
        {ec.vars.map((v) => {
          const old = prev?.vars.find((p) => p.n === v.n);
          const changed = !old || old.v !== v.v;
          return (
            <div
              key={`${v.n}-${v.v}`}
              className={`d4-var st-${v.st ?? "val"} ${changed && prev ? "is-new" : ""}`}
            >
              <span>{v.n}</span>
              <b>{v.v}</b>
            </div>
          );
        })}
        {ec.vars.length === 0 && (
          <div className="d4-var st-empty">
            <span>empty</span>
          </div>
        )}
      </div>
    </div>
  );
}

export function Machine({
  sample,
  frames,
  heapTitle = "HEAP",
  file,
  codeWidth = 600,
}: {
  sample: string;
  frames: readonly MFrame[];
  heapTitle?: string;
  file?: string;
  codeWidth?: number;
}) {
  const [i, setI] = useState(0);
  const f = frames[Math.min(i, frames.length - 1)] as MFrame;
  const p = i > 0 ? frames[i - 1] : undefined;
  const hasHeap = frames.some((x) => x.heap);
  const hasChain = frames.some((x) => x.chain);
  const code = (S[sample] ?? { code: "" }).code;
  const { lines, error } = split(f.out ?? []);
  return (
    <div className="d2-col" style={{ gap: 12 }}>
      <div className="d4-machine">
        <div style={{ width: codeWidth, flex: "none" }} className="d2-col">
          <CodeView code={code} active={f.line} size="sm" {...(file ? { file } : {})} />
        </div>
        <div className="d4-stackcol">
          <div className="d4-colhead">
            CALL STACK <small>top ↑</small>
          </div>
          <div className="d4-stack">
            {f.stack.map((e, n) => (
              <EcCard
                key={key(e, n, f.stack.length)}
                ec={e}
                prev={p?.stack.find((x) => x.name === e.name)}
                top={n === 0}
              />
            ))}
          </div>
        </div>
        {hasHeap && (
          <div className="d4-heapcol">
            <div className="d4-colhead">{heapTitle}</div>
            <div className="d4-heap">
              {(f.heap ?? []).map((h) => (
                <div key={h.id} className={`d4-obj is-${h.kind ?? "obj"}`}>
                  <b>{h.title}</b>
                  {h.rows?.map((r) => (
                    <div key={r} className="d4-obj-row">
                      {r}
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        )}
        <div className="d4-sidecol">
          <Terminal lines={lines} error={error} />
          {hasChain && (
            <div className="d4-chain">
              <div className="d4-colhead">SCOPE CHAIN</div>
              {(f.chain ?? []).map((c, n) => (
                <span key={`${c}-${n}`} className="d4-link">
                  {c}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
      <p className="d1-note" key={`n${i}`}>
        {f.note}
      </p>
      <StepBar index={i} last={frames.length - 1} onIndex={setI} autoMs={3400} />
    </div>
  );
}

export function SampleMachine({
  id,
  ...rest
}: {
  id: string;
  heapTitle?: string;
  codeWidth?: number;
}) {
  return <Machine sample={id} frames={W[id] ?? []} {...rest} />;
}

/* ───────────── variants: same idea, several code samples (all really run in the tests) ───────────── */

export interface Variant {
  id: string;
  label: ReactNode;
  sample: string;
  caption: ReactNode;
}

export function Variants({
  items,
  codeWidth = 640,
}: {
  items: readonly Variant[];
  codeWidth?: number;
}) {
  const [id, setId] = useState(items[0]?.id ?? "");
  const [ran, setRan] = useState(false);
  const v = items.find((x) => x.id === id) ?? (items[0] as Variant);
  const s = S[v.sample] as { code: string; out: string[] };
  const { lines, error } = split(s.out);
  return (
    <div className="d2-col" style={{ gap: 14 }}>
      <Seg
        label="variant"
        value={id}
        onChange={(x) => {
          setId(x);
          setRan(false);
        }}
        options={items.map((x) => ({ id: x.id, label: x.label }))}
      />
      <div className="d2-row" style={{ alignItems: "stretch", gap: 28, flexWrap: "nowrap" }}>
        <div style={{ width: codeWidth, flex: "none" }}>
          <CodeView code={s.code} size="sm" />
        </div>
        <div className="d2-col d2-grow" style={{ gap: 14 }} key={`${id}-${ran}`}>
          <Btn primary onClick={() => setRan(true)}>
            ▶ Run it
          </Btn>
          {ran ? (
            <Terminal lines={lines} error={error} />
          ) : (
            <Terminal lines={[]} empty="press Run" />
          )}
          <p className="d1-note">{v.caption}</p>
        </div>
      </div>
    </div>
  );
}

/* ───────────── pipeline ───────────── */

const STAGES = [
  {
    id: "parse",
    t: "Parsing",
    sub: "tokens → AST",
    out: "Syntax errors are caught here, before anything runs.",
  },
  {
    id: "compile",
    t: "Compilation",
    sub: "AST → bytecode",
    out: "Just in time: translated while the program is starting.",
  },
  {
    id: "exec",
    t: "Execution",
    sub: "bytecode runs",
    out: "Your code finally does something. Runtime errors appear here.",
  },
  {
    id: "opt",
    t: "Optimization",
    sub: "hot code → machine code",
    out: "Code that runs again and again is recompiled to be faster.",
  },
];

export function Pipeline() {
  const [i, setI] = useState(0);
  const st = STAGES[i] as (typeof STAGES)[number];
  return (
    <div className="d2-col" style={{ gap: 16 }}>
      <div className="d4-pipe">
        <div className="d4-pipe-src">
          <small>source</small>
          <code>var AST = "is Tree";</code>
        </div>
        {STAGES.map((s, n) => (
          <div
            key={s.id}
            className={`d4-stage ${n === i ? "is-on" : ""} ${n < i ? "is-done" : ""}`}
          >
            <b>{n + 1}</b>
            <span>{s.t}</span>
            <small>{s.sub}</small>
          </div>
        ))}
      </div>
      <p className="d1-note" key={i}>
        <b>{st.t}.</b> {st.out}
      </p>
      <StepBar index={i} last={STAGES.length - 1} onIndex={setI} autoMs={2600} />
    </div>
  );
}

/* ───────────── three ways to run code ───────────── */

const WAYS = {
  interp: {
    label: "Interpreter",
    start: 0,
    unit: 4,
    desc: "Reads and runs line by line. Starts instantly, but repeats the same work every time.",
  },
  comp: {
    label: "Compiler",
    start: 9,
    unit: 1,
    desc: "Translates everything first, then runs fast. Nothing happens until the translation is done.",
  },
  jit: {
    label: "JIT (modern JS)",
    start: 1,
    unit: 4,
    desc: "Starts interpreting at once, watches what is hot, and compiles those parts while the program runs.",
  },
} as const;

export function ThreeWays() {
  const [way, setWay] = useState<keyof typeof WAYS>("interp");
  const [t, setT] = useState(0);
  const [on, setOn] = useState(false);
  const w = WAYS[way];
  useEffect(() => {
    if (!on) return;
    if (t >= 24) {
      setOn(false);
      return;
    }
    const id = setTimeout(() => setT((x) => x + 1), 260);
    return () => clearTimeout(id);
  }, [on, t]);
  const runs = Array.from({ length: 6 }, (_, n) => n);
  const done = (n: number) => {
    const startAt = w.start + n * (way === "jit" ? (n < 2 ? 4 : 2) : w.unit);
    const dur = way === "jit" ? (n < 2 ? 4 : 2) : w.unit;
    return { startAt, dur };
  };
  return (
    <div className="d2-col" style={{ gap: 14 }}>
      <Seg
        label="how code runs"
        value={way}
        onChange={(x) => {
          setWay(x);
          setT(0);
          setOn(false);
        }}
        options={Object.entries(WAYS).map(([id, x]) => ({
          id: id as keyof typeof WAYS,
          label: x.label,
        }))}
      />
      <div className="d4-race">
        <div className="d4-race-axis">
          <span>time →</span>
        </div>
        {way !== "interp" && (
          <div className="d4-race-row">
            <label>{way === "comp" ? "translate all" : "start"}</label>
            <div className="d4-race-track">
              <i
                className="d4-bar is-prep"
                style={{
                  left: 0,
                  width: `${(way === "comp" ? 9 : 1) * 4}%`,
                  opacity: t > 0 ? 1 : 0.35,
                }}
              />
            </div>
          </div>
        )}
        {runs.map((n) => {
          const { startAt, dur } = done(n);
          const pct = Math.max(0, Math.min(1, (t - startAt) / dur));
          return (
            <div key={n} className="d4-race-row">
              <label>call {n + 1}</label>
              <div className="d4-race-track">
                <i
                  className={`d4-bar ${way === "jit" && n >= 2 ? "is-fast" : ""}`}
                  style={{ left: `${startAt * 4}%`, width: `${dur * 4 * pct}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
      <p className="d1-note">{w.desc}</p>
      <div className="d2-row">
        <Btn
          primary
          onClick={() => {
            setT(0);
            setOn(true);
          }}
        >
          ▶ Run the race
        </Btn>
        <Btn
          onClick={() => {
            setT(0);
            setOn(false);
          }}
        >
          Reset
        </Btn>
      </div>
    </div>
  );
}

/* ───────────── parse lab: tokens ↔ AST ───────────── */

export function ParseLab() {
  const [sel, setSel] = useState<number | null>(null);
  const treeLines = AST_JSON.split("\n");
  const lit = sel === null ? null : (AST_TOKENS[sel] as (typeof AST_TOKENS)[number]);
  const hit = (ln: string) => !!lit && ln.includes(lit.node);
  const kinds = ["Keyword", "Identifier", "Equal", "String", "Semicolon"];
  return (
    <div className="d4-parse">
      <div className="d2-col" style={{ gap: 18 }}>
        <div className="d4-tokens" aria-label={AST_SRC}>
          {AST_TOKENS.map((t, n) => (
            <button
              key={n}
              type="button"
              className={`d4-tok k-${kinds.indexOf(t.kind)} ${sel === n ? "is-on" : ""}`}
              onClick={() => setSel(n)}
            >
              <code>{t.text}</code>
              <small>{t.kind}</small>
            </button>
          ))}
        </div>
        <p className="d1-note">
          {lit
            ? `The token ${lit.text} (${lit.kind}) becomes the highlighted piece of the tree.`
            : "Click a token. The parser first splits the text into tokens, then arranges them into a tree."}
        </p>
        <p className="d1-cap">
          If a token cannot fit the tree (like `var x = ;`) the parse fails and nothing runs.
        </p>
      </div>
      <pre className="d4-json">
        {treeLines.map((ln, n) => (
          <div key={n} className={hit(ln) ? "is-hit" : ""}>
            {ln}
          </div>
        ))}
      </pre>
    </div>
  );
}

/* ───────────── hot function lab ───────────── */

export function HotLab() {
  const [n, setN] = useState(0);
  const hot = n >= 5;
  const cost = hot ? 1 : 4;
  return (
    <div className="d2-col" style={{ gap: 16 }}>
      <div className="d2-row" style={{ gap: 28, flexWrap: "nowrap", alignItems: "stretch" }}>
        <div style={{ width: 600, flex: "none" }}>
          <CodeView
            size="sm"
            code={`function add(a, b) {\n  return a + b;\n}\n\nadd(1, 2);`}
            active={5}
          />
        </div>
        <div className="d2-col d2-grow" style={{ gap: 14 }}>
          <div className={`d4-heat ${hot ? "is-hot" : ""}`}>
            <span>add() called</span>
            <b>{n}×</b>
            <div className="d4-heat-bar">
              <i style={{ width: `${Math.min(100, (n / 5) * 100)}%` }} />
            </div>
            <em>
              {hot
                ? "🔥 HOT: recompiled to optimized machine code"
                : "warming up… running as plain bytecode"}
            </em>
          </div>
          <div className="d4-costs">
            {Array.from({ length: Math.min(n, 10) }, (_, k) => (
              <i
                key={k}
                className={k >= 5 ? "is-fast" : ""}
                style={{ width: `${(k >= 5 ? 1 : 4) * 26}px` }}
              />
            ))}
          </div>
          <p className="d1-note">
            Each call costs {cost} unit{cost > 1 ? "s" : ""} now.{" "}
            {hot
              ? "Optimized code is far cheaper per call."
              : "Keep calling: the engine is counting."}
          </p>
        </div>
      </div>
      <div className="d2-row">
        <Btn primary onClick={() => setN((x) => x + 1)}>
          add(1, 2)
        </Btn>
        <Btn onClick={() => setN((x) => x + 5)}>×5</Btn>
        <Btn onClick={() => setN(0)}>Reset</Btn>
      </div>
    </div>
  );
}

/* ───────────── clickable anatomy (engine parts, execution context parts…) ───────────── */

export interface Part {
  id: string;
  title: string;
  body: ReactNode;
  tag?: string;
}

export function Anatomy({ parts, layout }: { parts: readonly Part[]; layout?: "row" | "grid" }) {
  const [id, setId] = useState(parts[0]?.id ?? "");
  const p = parts.find((x) => x.id === id) ?? (parts[0] as Part);
  return (
    <div className="d4-anat">
      <div className={`d4-anat-parts is-${layout ?? "grid"}`}>
        {parts.map((x) => (
          <button
            key={x.id}
            type="button"
            className={`d4-part ${x.id === id ? "is-on" : ""}`}
            onClick={() => setId(x.id)}
          >
            {x.tag && <small>{x.tag}</small>}
            {x.title}
          </button>
        ))}
      </div>
      <div className="d4-anat-body" key={p.id}>
        <h3>{p.title}</h3>
        <div>{p.body}</div>
      </div>
    </div>
  );
}

/* ───────────── event loop board ───────────── */

export function RuntimeBoard() {
  const [i, setI] = useState(0);
  const f = RUNTIME[i] as (typeof RUNTIME)[number];
  const code = (S["runtime"] as { code: string }).code;
  const lit = (x: string) => (f.lit.includes(x as never) ? "is-lit" : "");
  const { lines } = split(f.out);
  return (
    <div className="d2-col" style={{ gap: 12 }}>
      <div className="d4-machine">
        <div style={{ width: 640, flex: "none" }}>
          <CodeView code={code} active={f.line} size="sm" />
        </div>
        <div className="d4-rt">
          <div className="d4-rt-engine">
            <div className="d4-rt-label">JS ENGINE</div>
            <div className={`d4-rt-box ${lit("stack")}`}>
              <div className="d4-colhead">CALL STACK</div>
              {f.stack.map((s) => (
                <span key={s + i} className="d4-chip is-fn">
                  {s}
                </span>
              ))}
              {f.stack.length === 0 && <em>empty</em>}
            </div>
          </div>
          <div className="d4-rt-browser">
            <div className="d4-rt-label">BROWSER</div>
            <div className={`d4-rt-box ${lit("webapis")}`}>
              <div className="d4-colhead">WEB APIs</div>
              {f.webapis.map((s) => (
                <span key={s} className="d4-chip is-api">
                  {s}
                </span>
              ))}
              {f.webapis.length === 0 && <em>nothing waiting</em>}
            </div>
            <div className={`d4-rt-loop ${lit("loop")}`}>⟳ EVENT LOOP</div>
            <div className={`d4-rt-box ${lit("queue")}`}>
              <div className="d4-colhead">CALLBACK QUEUE</div>
              {f.queue.map((s) => (
                <span key={s + i} className="d4-chip is-q">
                  {s}
                </span>
              ))}
              {f.queue.length === 0 && <em>empty</em>}
            </div>
          </div>
        </div>
        <div className="d4-sidecol" style={{ width: 200, minWidth: 200, flex: "none" }}>
          <Terminal lines={lines} />
        </div>
      </div>
      <p className="d1-note" key={i}>
        {f.note}
      </p>
      <StepBar index={i} last={RUNTIME.length - 1} onIndex={setI} autoMs={3400} />
    </div>
  );
}

/* ───────────── stack overflow ───────────── */

export function StackOverflow() {
  const [n, setN] = useState(0);
  const [on, setOn] = useState(false);
  const MAX = 9;
  useEffect(() => {
    if (!on) return;
    if (n > MAX) {
      setOn(false);
      return;
    }
    const id = setTimeout(() => setN((x) => x + 1), 380);
    return () => clearTimeout(id);
  }, [on, n]);
  const crashed = n > MAX;
  const depth = Math.min(n, MAX);
  return (
    <div className="d2-col" style={{ gap: 14 }}>
      <div className="d2-row" style={{ gap: 28, flexWrap: "nowrap", alignItems: "stretch" }}>
        <div style={{ width: 520, flex: "none" }}>
          <CodeView
            code={(S["overflow"] as { code: string }).code}
            size="sm"
            active={crashed ? 2 : n > 0 ? 2 : 4}
          />
        </div>
        <div className="d4-so">
          <div className="d4-colhead">
            CALL STACK <small>limit reached → crash</small>
          </div>
          <div className={`d4-so-stack ${crashed ? "is-crash" : ""}`}>
            {Array.from({ length: depth }, (_, k) => (
              <div key={k} className="d4-so-ec" style={{ order: -k }}>
                recurse() <small>#{k + 1}</small>
              </div>
            ))}
          </div>
        </div>
        <div className="d2-col d2-grow">
          <Terminal
            lines={[]}
            error={crashed ? "RangeError: Maximum call stack size exceeded" : undefined}
            empty={on ? "recursing…" : "press Start"}
          />
        </div>
      </div>
      <p className="d1-note">
        Every call needs an execution context, and nothing ever returns here. Real engines allow
        roughly ten thousand frames; we show nine.
      </p>
      <div className="d2-row">
        <Btn
          primary
          onClick={() => {
            setN(0);
            setOn(true);
          }}
        >
          ▶ Call recurse()
        </Btn>
        <Btn
          onClick={() => {
            setN(0);
            setOn(false);
          }}
        >
          Reset
        </Btn>
      </div>
    </div>
  );
}

/* ───────────── scope rings ───────────── */

function Ring({
  node,
  path,
  found,
  step,
}: {
  node: ScopeNode;
  path: string[];
  found: string | null;
  step: number;
}) {
  const idx = path.indexOf(node.id);
  const visited = idx >= 0 && idx <= step;
  const isFound = found === node.id && visited;
  return (
    <div
      className={`d4-ring ${visited ? "is-visit" : ""} ${isFound ? "is-found" : ""} lvl-${node.id}`}
    >
      <div className="d4-ring-head">
        {node.title}
        <code>{node.vars.join(", ")}</code>
      </div>
      <div className="d4-ring-kids">
        {node.children?.map((c) => (
          <Ring key={c.id} node={c} path={path} found={found} step={step} />
        ))}
      </div>
    </div>
  );
}

export function ScopeRings() {
  const [li, setLi] = useState(0);
  const [step, setStep] = useState(-1);
  const l = LOOKUPS[li] as (typeof LOOKUPS)[number];
  useEffect(() => {
    if (step < 0 || step >= l.path.length) return;
    const id = setTimeout(() => setStep((s) => s + 1), 650);
    return () => clearTimeout(id);
  }, [step, l]);
  const done = step >= l.path.length - 1 && step >= 0;
  return (
    <div className="d2-col" style={{ gap: 14 }}>
      <div className="d2-row" style={{ gap: 20 }}>
        <span className="d1-cap">Inside second(), look up:</span>
        <Seg
          label="variable"
          value={String(li)}
          onChange={(x) => {
            setLi(Number(x));
            setStep(-1);
          }}
          options={LOOKUPS.map((x, n) => ({ id: String(n), label: x.name }))}
        />
        <Btn primary onClick={() => setStep(0)}>
          🔍 Look it up
        </Btn>
      </div>
      <div className="d4-rings">
        <Ring node={SCOPE_TREE} path={l.path} found={l.found} step={step} />
      </div>
      <p className="d1-note" key={`${li}-${done}`}>
        {done
          ? l.why
          : "The engine always starts in the current scope and walks outwards, one level at a time."}
        {done && !l.found && <b className="d4-bad"> ✖</b>}
      </p>
    </div>
  );
}

/* ───────────── garbage collector ───────────── */

interface GNode {
  id: string;
  label: string;
  x: number;
  y: number;
}
const GN: GNode[] = [
  { id: "a", label: "user", x: 12, y: 18 },
  { id: "b", label: "cart", x: 40, y: 18 },
  { id: "c", label: "items[]", x: 68, y: 18 },
  { id: "d", label: "temp", x: 12, y: 62 },
  { id: "e", label: "old cart", x: 40, y: 62 },
  { id: "f", label: "cache", x: 68, y: 62 },
];
const EDGES: [string, string][] = [
  ["a", "b"],
  ["b", "c"],
  ["d", "e"],
  ["e", "c"],
  ["f", "c"],
];

export function GcLab() {
  const [roots, setRoots] = useState<Record<string, boolean>>({ a: true, d: true });
  const [phase, setPhase] = useState<"idle" | "mark" | "sweep">("idle");
  const [swept, setSwept] = useState<string[]>([]);
  const reach = useMemo(() => {
    const seen = new Set<string>();
    const go = (id: string) => {
      if (seen.has(id)) return;
      seen.add(id);
      EDGES.filter(([f]) => f === id).forEach(([, t]) => go(t));
    };
    Object.entries(roots).forEach(([id, on]) => on && go(id));
    return seen;
  }, [roots]);
  const timer = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => () => timer.current.forEach(clearTimeout), []);
  const run = () => {
    timer.current.forEach(clearTimeout);
    setSwept([]);
    setPhase("mark");
    timer.current = [
      setTimeout(() => {
        setPhase("sweep");
        setSwept(GN.filter((g) => !reach.has(g.id)).map((g) => g.id));
      }, 1600),
      setTimeout(() => setPhase("idle"), 3400),
    ];
  };
  const toggle = (id: string) => {
    setRoots((r) => ({ ...r, [id]: !r[id] }));
    setPhase("idle");
    setSwept([]);
  };
  const dead = GN.filter((g) => !reach.has(g.id)).length;
  return (
    <div className="d2-col" style={{ gap: 14 }}>
      <div className="d4-gc">
        <svg
          viewBox="0 0 100 80"
          preserveAspectRatio="none"
          className="d4-gc-edges"
          aria-hidden="true"
        >
          {EDGES.map(([f, t]) => {
            const a = GN.find((g) => g.id === f) as GNode;
            const b = GN.find((g) => g.id === t) as GNode;
            return (
              <line
                key={f + t}
                x1={a.x + 9}
                y1={a.y * 0.88 + 9}
                x2={b.x + 9}
                y2={b.y * 0.88 + 9}
                className={reach.has(f) && phase !== "idle" ? "is-mark" : ""}
              />
            );
          })}
        </svg>
        {GN.map((g) => {
          const isRoot = g.id in roots;
          const alive = reach.has(g.id);
          const gone = swept.includes(g.id);
          return (
            <div
              key={g.id}
              className={`d4-node ${phase === "mark" && alive ? "is-marked" : ""} ${gone ? "is-gone" : ""} ${!alive && phase === "idle" ? "is-orphan" : ""}`}
              style={{ left: `${g.x}%`, top: `${g.y * 1.1}%` }}
            >
              {isRoot && (
                <button
                  type="button"
                  className={`d4-root ${roots[g.id] ? "is-on" : ""}`}
                  onClick={() => toggle(g.id)}
                  title="toggle this reference from the stack"
                >
                  {roots[g.id] ? "root ✂" : "cut ✓"}
                </button>
              )}
              {g.label}
            </div>
          );
        })}
      </div>
      <p className="d1-note">
        {phase === "mark" &&
          "Mark: starting from the roots, everything reachable is marked as alive."}
        {phase === "sweep" &&
          `Sweep: ${swept.length} unmarked object${swept.length === 1 ? "" : "s"} freed.`}
        {phase === "idle" &&
          (dead
            ? `${dead} object${dead === 1 ? " is" : "s are"} unreachable. Run the collector to free them.`
            : "Everything is reachable from a root, so nothing can be freed. Cut a root reference (click ✂) to see what changes.")}
      </p>
      <div className="d2-row">
        <Btn primary onClick={run}>
          ♻ Run garbage collector
        </Btn>
        <Btn
          onClick={() => {
            setRoots({ a: true, d: true });
            setSwept([]);
            setPhase("idle");
          }}
        >
          Reset
        </Btn>
      </div>
    </div>
  );
}

export type { St };
