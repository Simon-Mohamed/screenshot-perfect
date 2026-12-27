import { useState, type ReactNode } from "react";
import { CodeView, Seg, StepBar, Terminal } from "./day-1-ui";
import { S } from "./day-4-data";
import { Z, splitOut } from "./day-4-viz";
import "./day-4.css";

/* ───────────── nested scope boxes with an animated lookup ───────────── */

export interface SVar {
  n: string;
  tag?: string;
}
export interface SBox {
  id: string;
  title: string;
  kind: "global" | "function" | "block";
  vars: SVar[];
  kids?: SBox[];
}
export interface Probe {
  name: string;
  /** Scope ids searched, inner to outer. */
  path: string[];
  found: string | null;
}
export interface SFrame {
  line: number;
  current: string | null;
  note: string;
  probe?: Probe;
  out?: string[];
  /** "boxId.var" entries drawn as highlighted or as shadowed. */
  hl?: string[];
  shadowed?: string[];
  stack?: string[];
}
export interface SceneCfg {
  sample: string;
  tree: SBox;
  frames: SFrame[];
}

const parentsOf = (t: SBox, id: string, acc: string[] = []): string[] | null => {
  if (t.id === id) return [...acc, t.id].reverse();
  for (const k of t.kids ?? []) {
    const r = parentsOf(k, id, [...acc, t.id]);
    if (r) return r;
  }
  return null;
};
/** The lexical chain: the box itself, then its parents, outward. */
export const chainOf = (t: SBox, id: string): string[] => parentsOf(t, id) ?? [];

function Box({ b, f, chain, tree }: { b: SBox; f: SFrame; chain: string[]; tree: SBox }) {
  const isCur = f.current === b.id;
  const acc = chain.includes(b.id);
  const probeIdx = f.probe ? f.probe.path.indexOf(b.id) : -1;
  const lastProbe = f.probe && probeIdx === f.probe.path.length - 1;
  const found = f.probe && f.probe.found === b.id;
  const miss = f.probe && f.probe.found === null && lastProbe;
  const outer = chain[chain.length - 1] === b.id && f.current !== null;
  void outer;
  return (
    <div
      className={`d4-sb kind-${b.kind} ${isCur ? "is-cur" : ""} ${f.current !== null && !acc ? "is-dim" : ""} ${probeIdx >= 0 ? "is-probe" : ""} ${found ? "is-found" : ""} ${miss ? "is-miss" : ""}`}
      style={probeIdx >= 0 ? { animationDelay: `${probeIdx * 600}ms` } : undefined}
    >
      <div className="d4-sb-head">
        <b>{b.title}</b>
        <small>
          {b.kind === "global"
            ? "global scope"
            : b.kind === "function"
              ? "function scope"
              : "block scope"}
        </small>
      </div>
      <div className="d4-sb-vars">
        {b.vars.map((v) => {
          const key = `${b.id}.${v.n}`;
          const hit = found && f.probe?.name === v.n;
          return (
            <span
              key={v.n}
              className={`d4-sv ${hit ? "is-hit" : ""} ${f.hl?.includes(key) ? "is-hl" : ""} ${f.shadowed?.includes(key) ? "is-shadowed" : ""}`}
            >
              {v.n}
              {v.tag && <small>{v.tag}</small>}
            </span>
          );
        })}
        {b.vars.length === 0 && <span className="d4-sv is-none">no variables</span>}
      </div>
      {miss && <div className="d4-sb-miss">“{f.probe?.name}” not found anywhere ✖</div>}
      {b.kids && b.kids.length > 0 && (
        <div className="d4-sb-kids">
          {b.kids.map((k) => (
            <Box key={k.id} b={k} f={f} chain={chain} tree={tree} />
          ))}
        </div>
      )}
    </div>
  );
}

export function ScopeScene({
  cfg,
  codeWidth = 520,
  compact = false,
  zoom = 1,
}: {
  cfg: SceneCfg;
  codeWidth?: number;
  compact?: boolean;
  zoom?: number;
}) {
  const [i, setI] = useState(0);
  const f = cfg.frames[Math.min(i, cfg.frames.length - 1)] as SFrame;
  const chain = f.current ? chainOf(cfg.tree, f.current) : [];
  const code = (S[cfg.sample] as { code: string }).code;
  const { lines, error } = splitOut(f.out ?? []);
  const hasStack = cfg.frames.some((x) => x.stack);
  return (
    <div className="d2-col" style={{ gap: 10 }}>
      <div
        className={`d4-machine ${compact ? "is-compact" : ""}`}
        style={{
          zoom,
          width: Math.floor(1690 / zoom),
          ["--mz" as string]: zoom,
          ["--cs" as string]: "19px",
        }}
      >
        <div style={{ width: codeWidth, flex: "none", gap: 10 }} className="d2-col">
          <CodeView code={code} active={f.line} size="sm" />
          {!compact && (f.out?.length ?? 0) > 0 && <Terminal lines={lines} error={error} />}
        </div>
        {hasStack && (
          <div className="d4-stackcol" style={{ width: 230 }}>
            <div className="d4-colhead">CALL STACK</div>
            <div className="d4-stack" style={{ minHeight: 0 }}>
              {(f.stack ?? []).map((s, n) => (
                <div
                  key={`${s}${n}`}
                  className={`d4-ec ${n === 0 ? "is-top" : ""} ${s === "Global" ? "is-global" : ""}`}
                >
                  <div className="d4-ec-head">{s}</div>
                </div>
              ))}
            </div>
            <small className="d1-cap" style={{ marginTop: 8, fontSize: 14 }}>
              who called whom
            </small>
          </div>
        )}
        <div className="d4-scopecol" key={i}>
          <div className="d4-colhead">
            SCOPES <small>where code was written</small>
          </div>
          <Box b={cfg.tree} f={f} chain={chain} tree={cfg.tree} />
          {compact && (f.out?.length ?? 0) > 0 && (
            <div style={{ marginTop: 10 }}>
              <Terminal lines={lines} error={error} />
            </div>
          )}
          <div className="d4-key2">
            <span className="k-cur">● running here</span>
            <span className="k-acc">● reachable from here</span>
            <span className="k-dim">● out of reach</span>
          </div>
        </div>
      </div>
      <p className="d1-note d4-cap" key={`n${i}`}>
        {f.note}
      </p>
      <StepBar index={i} last={cfg.frames.length - 1} onIndex={setI} autoMs={4200} />
    </div>
  );
}

export function SceneTabs({
  tabs,
  codeWidth,
  zoom,
}: {
  tabs: { id: string; label: ReactNode; cfg: SceneCfg }[];
  codeWidth?: number;
  zoom?: number;
}) {
  const [id, setId] = useState(tabs[0]?.id ?? "");
  const t = tabs.find((x) => x.id === id) ?? tabs[0];
  if (!t) return null;
  return (
    <div className="d2-col" style={{ gap: 10 }}>
      <Seg
        label="scope type"
        value={id}
        onChange={setId}
        options={tabs.map((x) => ({ id: x.id, label: x.label }))}
      />
      <ScopeScene
        key={t.id}
        cfg={t.cfg}
        {...(codeWidth ? { codeWidth } : {})}
        {...(zoom ? { zoom } : {})}
      />
    </div>
  );
}

/* ───────────── scope data (checked against real runs in the tests) ───────────── */

const mainTree: SBox = {
  id: "global",
  title: "Global",
  kind: "global",
  vars: [
    { n: "myName", tag: "const" },
    { n: "firstName", tag: "function" },
  ],
  kids: [
    {
      id: "first",
      title: "firstName()",
      kind: "function",
      vars: [
        { n: "age", tag: "const" },
        { n: "gender", tag: "var · from the if" },
        { n: "second", tag: "function" },
      ],
      kids: [
        { id: "if", title: "if block", kind: "block", vars: [{ n: "salary", tag: "const" }] },
        { id: "second", title: "second()", kind: "function", vars: [{ n: "job", tag: "let" }] },
      ],
    },
  ],
};
const lookupFrames: SFrame[] = [
  {
    line: 15,
    current: "second",
    note: "second() is running. Its scope chain is: second() → firstName() → Global, because that is how the functions are nested in the code.",
    stack: undefined as never,
  },
  {
    line: 10,
    current: "second",
    probe: { name: "myName", path: ["second", "first", "global"], found: "global" },
    out: ["Mona"],
    note: "myName: not in second(), not in firstName(), found in Global. JavaScript walks outward one level at a time.",
  },
  {
    line: 11,
    current: "second",
    probe: { name: "age", path: ["second", "first"], found: "first" },
    out: ["Mona", "30"],
    note: "age: not in second(); the next scope outward, firstName(), has it.",
  },
  {
    line: 12,
    current: "second",
    probe: { name: "job", path: ["second"], found: "second" },
    out: ["Mona", "30", "Developer"],
    note: "job: found immediately in the current scope.",
  },
  {
    line: 13,
    current: "second",
    probe: { name: "salary", path: ["second", "first", "global"], found: null },
    out: ["Mona", "30", "Developer", "ReferenceError: salary is not defined"],
    note: "salary is not in second(), firstName() or Global. The if block is a sibling, not an outer scope: ReferenceError.",
  },
].map((x) => {
  const { stack, ...rest } = x as SFrame;
  void stack;
  return rest as SFrame;
});
export const SCENES: Record<string, SceneCfg> = {
  own: {
    sample: "scope",
    tree: mainTree,
    frames: [
      {
        line: 1,
        current: "global",
        note: "Global scope: myName and firstName are declared at the top level, outside any function or block.",
      },
      {
        line: 17,
        current: "first",
        note: "Calling firstName() creates a function scope. Variables declared inside the function belong to it.",
      },
      { line: 3, current: "first", note: "const age: owned by firstName()'s function scope." },
      {
        line: 5,
        current: "if",
        note: "Inside the if block, const salary is BLOCK scoped: it exists only between these braces.",
      },
      {
        line: 6,
        current: "if",
        hl: ["first.gender"],
        note: "var ignores blocks. gender is declared inside the if, but it belongs to the whole function scope of firstName().",
      },
      {
        line: 9,
        current: "second",
        note: "second() is a nested function with its own function scope. let job lives there.",
      },
    ],
  },
  lookup: { sample: "scope", tree: mainTree, frames: lookupFrames },
  tGlobal: {
    sample: "scopeGlobal",
    tree: {
      id: "global",
      title: "Global",
      kind: "global",
      vars: [
        { n: "site", tag: "var" },
        { n: "show", tag: "function" },
      ],
      kids: [{ id: "show", title: "show()", kind: "function", vars: [] }],
    },
    frames: [
      {
        line: 1,
        current: "global",
        note: "Declared at the top level, site belongs to the global scope.",
      },
      {
        line: 5,
        current: "show",
        note: "show() runs in its own function scope, which has no site of its own.",
      },
      {
        line: 3,
        current: "show",
        probe: { name: "site", path: ["show", "global"], found: "global" },
        out: ["ITI"],
        note: "Global variables are visible from every scope that is inside the global scope: everywhere.",
      },
    ],
  },
  tFunction: {
    sample: "scopeFunction",
    tree: {
      id: "global",
      title: "Global",
      kind: "global",
      vars: [{ n: "calc", tag: "function" }],
      kids: [{ id: "calc", title: "calc()", kind: "function", vars: [{ n: "total", tag: "var" }] }],
    },
    frames: [
      {
        line: 2,
        current: "calc",
        note: "total is declared inside calc(): it belongs to the function scope.",
      },
      {
        line: 3,
        current: "calc",
        probe: { name: "total", path: ["calc"], found: "calc" },
        out: ["42"],
        note: "Inside the function it is visible.",
      },
      {
        line: 6,
        current: "global",
        probe: { name: "total", path: ["global"], found: null },
        out: ["42", "ReferenceError: total is not defined"],
        note: "Outside, the search starts in Global and finds nothing. Function variables are private to the function.",
      },
    ],
  },
  tBlock: {
    sample: "scopeBlock",
    tree: {
      id: "global",
      title: "Global",
      kind: "global",
      vars: [{ n: "b", tag: "var · from the block" }],
      kids: [{ id: "blk", title: "if block", kind: "block", vars: [{ n: "a", tag: "let" }] }],
    },
    frames: [
      { line: 2, current: "blk", note: "let a: scoped to the block between the braces." },
      {
        line: 3,
        current: "blk",
        hl: ["global.b"],
        note: "var b ignores the block and belongs to the enclosing scope, here the global scope.",
      },
      {
        line: 5,
        current: "global",
        probe: { name: "b", path: ["global"], found: "global" },
        out: ["2"],
        note: "b escaped the block, so it can be read here.",
      },
      {
        line: 6,
        current: "global",
        probe: { name: "a", path: ["global"], found: null },
        out: ["2", "ReferenceError: a is not defined"],
        note: "a stayed inside the block. let and const respect blocks; var does not.",
      },
    ],
  },
  shadow: {
    sample: "shadow",
    tree: {
      id: "global",
      title: "Global",
      kind: "global",
      vars: [
        { n: "x", tag: "10" },
        { n: "test", tag: "function" },
      ],
      kids: [{ id: "test", title: "test()", kind: "function", vars: [{ n: "x", tag: "5" }] }],
    },
    frames: [
      { line: 1, current: "global", note: "A global x holds 10." },
      { line: 6, current: "test", note: "test() is called and gets its own scope." },
      {
        line: 3,
        current: "test",
        note: "The function declares its own x: now two different variables share one name, in two different scopes.",
      },
      {
        line: 4,
        current: "test",
        probe: { name: "x", path: ["test"], found: "test" },
        shadowed: ["global.x"],
        out: ["5"],
        note: "The lookup starts inside and stops at the FIRST x it meets: the inner one shadows the outer one. The outer x is hidden, not changed.",
      },
      {
        line: 7,
        current: "global",
        probe: { name: "x", path: ["global"], found: "global" },
        out: ["5", "10"],
        note: "Back outside, the global x was never touched: 10.",
      },
    ],
  },
  chain: {
    sample: "chain",
    tree: {
      id: "global",
      title: "Global",
      kind: "global",
      vars: [{ n: "a" }, { n: "first", tag: "function" }, { n: "third", tag: "function" }],
      kids: [
        {
          id: "first",
          title: "first()",
          kind: "function",
          vars: [{ n: "b" }, { n: "second", tag: "function" }],
          kids: [{ id: "second", title: "second()", kind: "function", vars: [{ n: "c" }] }],
        },
        { id: "third", title: "third()", kind: "function", vars: [{ n: "d" }] },
      ],
    },
    frames: [
      {
        line: 2,
        current: "first",
        stack: ["first()", "Global"],
        note: "first() is called from the top level.",
      },
      {
        line: 5,
        current: "second",
        stack: ["second()", "first()", "Global"],
        note: "first() calls second(): the stack grows.",
      },
      {
        line: 8,
        current: "third",
        stack: ["third()", "second()", "first()", "Global"],
        note: "second() calls third(): four contexts deep. But look at the scopes: third() was WRITTEN at the top level, so only third() and Global are reachable from it.",
      },
      {
        line: 13,
        current: "third",
        stack: ["third()", "second()", "first()", "Global"],
        probe: { name: "d", path: ["third"], found: "third" },
        note: "d is local to third(): found.",
      },
      {
        line: 13,
        current: "third",
        stack: ["third()", "second()", "first()", "Global"],
        probe: { name: "c", path: ["third", "global"], found: null },
        out: ["ReferenceError: c is not defined"],
        note: "c lives in second(), which is on the CALL STACK but not on third()'s SCOPE CHAIN. Who called whom does not matter for lookups; where the code was written does.",
      },
    ],
  },
};

/* ───────────── hoisting matrix ───────────── */

interface HRow {
  id: string;
  label: string;
  sample: string;
  creation: string;
  tone: "undef" | "tdz" | "fn";
}
export const HOIST_ROWS: HRow[] = [
  { id: "var", label: "var", sample: "hoistVar", creation: "undefined", tone: "undef" },
  { id: "let", label: "let", sample: "tdz", creation: "uninitialized", tone: "tdz" },
  { id: "const", label: "const", sample: "tdzConst", creation: "uninitialized", tone: "tdz" },
  {
    id: "decl",
    label: "function declaration",
    sample: "fnDecl",
    creation: "the whole function",
    tone: "fn",
  },
  {
    id: "exprVar",
    label: "var f = function () {}",
    sample: "fnVar",
    creation: "undefined",
    tone: "undef",
  },
  {
    id: "exprLet",
    label: "let f = function () {}",
    sample: "fnLet",
    creation: "uninitialized",
    tone: "tdz",
  },
];
const firstLine = (id: string) => (S[id]?.out ?? []).slice(0, 1)[0] ?? "";

export function HoistMatrix() {
  const [id, setId] = useState("var");
  const row = HOIST_ROWS.find((r) => r.id === id) ?? (HOIST_ROWS[0] as HRow);
  const s = S[row.sample] as { code: string; out: string[] };
  const { lines, error } = splitOut(s.out);
  return (
    <Z z={1.2}>
      <div className="d4-hm">
        <div className="d4-hm-grid">
          <div className="d4-hm-h" />
          <div className="d4-hm-h">Creation phase</div>
          <div className="d4-hm-h">Used before its line</div>
          {HOIST_ROWS.map((r) => {
            const res = firstLine(r.sample).replace(/^(\w+Error): .*/, "$1");
            return (
              <div
                key={r.id}
                className={`d4-hm-row ${r.id === id ? "is-on" : ""}`}
                onClick={() => setId(r.id)}
                role="button"
                tabIndex={0}
              >
                <code>{r.label}</code>
                <span className={`d4-hm-chip c-${r.tone}`}>{r.creation}</span>
                <span
                  className={`d4-hm-chip ${res.endsWith("Error") ? "r-err" : res === "undefined" ? "r-undef" : "r-ok"}`}
                >
                  {res.endsWith("Error") ? `✖ ${res}` : res}
                </span>
              </div>
            );
          })}
        </div>
        <div className="d2-col" style={{ gap: 12, flex: 1, minWidth: 0 }}>
          <CodeView code={s.code} size="sm" />
          <Terminal lines={lines} error={error} />
        </div>
      </div>
    </Z>
  );
}

/* ───────────── journey (recap) ───────────── */

export interface JStep {
  id: string;
  label: string;
  take: ReactNode;
  sample?: string;
}
export function Journey({ steps }: { steps: readonly JStep[] }) {
  const [i, setI] = useState(0);
  const s = steps[i] as JStep;
  const smp = s.sample ? (S[s.sample] as { code: string; out: string[] }) : undefined;
  const { lines, error } = splitOut(smp?.out ?? []);
  return (
    <div className="d2-col" style={{ gap: 20, paddingTop: 34 }}>
      <div className="d4-road">
        {steps.map((x, n) => (
          <button
            key={x.id}
            type="button"
            className={`d4-stop ${n === i ? "is-on" : ""} ${n < i ? "is-past" : ""}`}
            onClick={() => setI(n)}
          >
            <i>{n + 1}</i>
            <span>{x.label}</span>
          </button>
        ))}
      </div>
      <div className="d4-take" key={s.id}>
        <div className="d4-take-text">{s.take}</div>
        {smp && (
          <div className="d2-col" style={{ gap: 10, width: 640, flex: "none" }}>
            <CodeView code={smp.code} size="sm" />
            <Terminal lines={lines} error={error} />
          </div>
        )}
      </div>
    </div>
  );
}
