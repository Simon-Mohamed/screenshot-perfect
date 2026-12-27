import { useState, type CSSProperties, type ReactNode } from "react";
import { Btn, CodeView, Seg, StepBar, Terminal } from "./day-1-ui";
import { splitOut } from "./day-4-viz";
import { CODES } from "./day-7-codes";
import { OUT } from "./day-7-out";
import { CODES8 } from "./day-8-codes";
import { OUT8 } from "./day-8-out";
import { CODES9, MODS } from "./day-9-codes";
import { OUT9 } from "./day-9-out";
import "./day-7.css";

const PAL = ["var(--c0)", "var(--c1)", "var(--c2)", "var(--c3)", "var(--c4)"];
export const col = (i: number) => ({ ["--c" as string]: PAL[i % PAL.length] }) as CSSProperties;
export const at = <T,>(a: readonly T[], i: number): T => a[i] as T;

const modCode = (id: string): string | undefined => {
  const m = MODS[id];
  if (!m) return undefined;
  const files = Object.entries(m.files).map(([n, c]) => `// ${n}\n${c}`);
  return [...files, `// main.js\n${m.main}`].join("\n");
};
export const codeOf = (id: string): string =>
  CODES[id] ?? CODES8[id] ?? CODES9[id] ?? modCode(id) ?? `// missing sample ${id}`;
export const outOf = (id: string): string[] => OUT[id] ?? OUT8[id] ?? OUT9[id] ?? [];

/** Short form of a sample's output used by the quizzes: error messages reduce to their name. */
export const short = (id: string): string =>
  outOf(id)
    .map((l) => l.replace(/^(\w+Error): .*/, "$1"))
    .join(", ");

export const sizeFor = (code: string): "md" | "sm" => {
  const lines = code.split("\n");
  return lines.length <= 9 && Math.max(...lines.map((l) => l.length)) <= 50 ? "md" : "sm";
};

/** Wide samples get a wider code column so no line is cut off. */
export const colsFor = (code: string): { gridTemplateColumns: string } => ({
  gridTemplateColumns:
    Math.max(...code.split("\n").map((l) => l.length)) <= 54
      ? "minmax(0, 1.45fr) minmax(0, 1fr)"
      : "minmax(0, 2.1fr) minmax(0, 1fr)",
});

/* ───────────────────────── Lab: predict, run, read ───────────────────────── */

export interface LabTab {
  id: string;
  label: ReactNode;
  /** Shown after Run: why the output is what it is. */
  note?: ReactNode;
  hot?: number[];
}

export function Lab({ tabs }: { tabs: readonly LabTab[] }) {
  const [id, setId] = useState(at(tabs, 0).id);
  const [ran, setRan] = useState(false);
  const tab = tabs.find((t) => t.id === id) ?? at(tabs, 0);
  const code = codeOf(tab.id);
  const { lines, error } = splitOut(ran ? outOf(tab.id) : []);
  const parse = ran && error?.startsWith("SyntaxError");
  return (
    <div className="d7-lab" style={colsFor(code)}>
      <div className="d2-col" style={{ gap: 12 }}>
        {tabs.length > 1 && (
          <Seg
            label="variant"
            value={id}
            onChange={(v) => {
              setId(v);
              setRan(false);
            }}
            options={tabs.map((t) => ({ id: t.id, label: t.label }))}
          />
        )}
        <CodeView code={code} size={sizeFor(code)} hot={ran ? (tab.hot ?? []) : []} />
      </div>
      <div className="d7-side">
        <div className="d2-row" style={{ alignItems: "center" }}>
          <Btn primary onClick={() => setRan(true)}>
            ▶ Run
          </Btn>
          {ran && (
            <Btn onClick={() => setRan(false)} label="Reset">
              Reset
            </Btn>
          )}
        </div>
        <Terminal lines={lines} error={error} empty="predict first, then press Run" />
        {parse && (
          <div className="d7-note">
            <b>Parsing failed</b>, so not a single line ran.
          </div>
        )}
        {ran ? (
          tab.note && <div className="d7-note">{tab.note}</div>
        ) : (
          <div className="d7-wait">What will it print? Decide, then run.</div>
        )}
      </div>
    </div>
  );
}

/* ───────────────────────── Walk: variables and the heap, line by line ───────────────────────── */

export interface WVar {
  n: string;
  v?: string;
  /** Points at a heap box (its id). */
  ref?: string;
  frozen?: boolean;
}
export interface WHeap {
  id: string;
  v: string;
}
export interface WStep {
  line?: number;
  note: ReactNode;
  vars: WVar[];
  heap?: WHeap[];
  out?: string[];
}

export function Walk({
  code,
  steps,
  heapTitle = "Heap · objects live here",
}: {
  code: string;
  steps: readonly WStep[];
  heapTitle?: string;
}) {
  const [i, setI] = useState(0);
  const s = at(steps, Math.min(i, steps.length - 1));
  const ids = Array.from(new Set(steps.flatMap((x) => (x.heap ?? []).map((h) => h.id))));
  const colOf = (id: string) => col(Math.max(0, ids.indexOf(id)));
  const { lines, error } = splitOut(s.out ?? []);
  return (
    <div className="d2-col" style={{ gap: 12, paddingTop: 10 }}>
      <div className="d7-lab" style={{ paddingTop: 0, ...colsFor(code) }}>
        <CodeView code={code} size={sizeFor(code)} active={s.line} />
        <div className="d7-side">
          <div>
            <div className="d7-lbl">Variables</div>
            <div className="d7-vars">
              {s.vars.map((v) => (
                <div key={v.n} className={`d7-var ${v.frozen ? "is-frozen" : ""}`}>
                  <span>{v.n}</span>
                  {v.ref ? (
                    <>
                      <span>➜</span>
                      <span className="d7-ref" style={colOf(v.ref)}>
                        {v.ref}
                      </span>
                    </>
                  ) : (
                    <>
                      <span className="d7-eq">=</span>
                      <span>{v.v}</span>
                    </>
                  )}
                </div>
              ))}
            </div>
          </div>
          {(s.heap?.length ?? 0) > 0 && (
            <div>
              <div className="d7-lbl">{heapTitle}</div>
              <div className="d7-vars">
                {s.heap?.map((h) => (
                  <div key={h.id} className="d7-heap" style={colOf(h.id)}>
                    <span className="d7-ref">{h.id}</span>
                    <span>{h.v}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
          {(s.out?.length ?? 0) > 0 && <Terminal lines={lines} error={error} />}
        </div>
      </div>
      <div className="d7-note" style={{ minHeight: 76 }}>
        {s.note}
      </div>
      <StepBar index={i} last={steps.length - 1} onIndex={setI} autoMs={1700} />
    </div>
  );
}

/* ───────────────────────── Pairing: pattern ↔ value ───────────────────────── */

export interface Link {
  to: string;
  from: number[];
  val: string;
  note: ReactNode;
  /** A default value was used although the source had a (undefined) value. */
  def?: boolean;
}

export function Pairing({
  code,
  values,
  links,
  intro,
  vLabel = "value being taken apart",
}: {
  code: string;
  values: readonly string[];
  links: readonly Link[];
  intro: ReactNode;
  vLabel?: string;
}) {
  const [i, setI] = useState(0);
  const owner = (k: number) => links.findIndex((l, j) => j < i && l.from.includes(k));
  const done = i === links.length;
  const cur = i > 0 ? at(links, i - 1) : undefined;
  return (
    <div className="d2-col" style={{ gap: 14, paddingTop: 10 }}>
      <CodeView code={code} size={code.split("\n").length > 3 ? "sm" : "md"} />
      <div>
        <div className="d7-lbl">{vLabel}</div>
        <div className="d7-chips">
          {values.map((v, k) => {
            const o = owner(k);
            const now = o === i - 1 && o >= 0;
            return (
              <div
                key={k}
                style={o >= 0 ? col(o) : undefined}
                className={`d7-chip ${o >= 0 ? "is-link" : ""} ${now ? "is-now" : ""} ${done && o < 0 ? "is-unused" : ""}`}
              >
                {v}
                <i>{done && o < 0 ? "unused" : `[${k}]`}</i>
              </div>
            );
          })}
        </div>
      </div>
      <div>
        <div className="d7-lbl">variables created</div>
        <div className="d7-chips" style={{ minHeight: 70 }}>
          {links.slice(0, i).map((l, j) => (
            <div
              key={l.to}
              style={col(j)}
              className={`d7-chip d7-var-chip ${l.from.length === 0 || l.def ? "is-default" : ""} ${j === i - 1 ? "is-now" : ""}`}
            >
              {l.to}
              <span className="d7-eq">=</span>
              {l.val}
            </div>
          ))}
        </div>
      </div>
      <div className="d7-note" style={{ minHeight: 76 }}>
        {cur ? cur.note : intro}
      </div>
      <StepBar index={i} last={links.length} onIndex={setI} autoMs={1700} />
    </div>
  );
}

/* ───────────────────────── Morph: the same function, shorter each time ───────────────────────── */

export interface MorphStep {
  code: string;
  note: ReactNode;
  hot?: number[];
}

export function Morph({ steps }: { steps: readonly MorphStep[] }) {
  const [i, setI] = useState(0);
  const s = at(steps, i);
  return (
    <div className="d2-col" style={{ gap: 14, paddingTop: 10 }}>
      <div className="d7-lab" style={{ paddingTop: 0, gridTemplateColumns: "1.25fr 1fr" }}>
        <CodeView code={s.code} size="md" hot={s.hot ?? []} />
        <div className="d7-note">{s.note}</div>
      </div>
      <StepBar index={i} last={steps.length - 1} onIndex={setI} autoMs={2200} />
    </div>
  );
}

/* ───────────────────────── var / let in a loop ───────────────────────── */

export function LoopViz() {
  const [mode, setMode] = useState<"var" | "let">("var");
  const [i, setI] = useState(0);
  const isVar = mode === "var";
  const notes = [
    "The loop starts with i = 0.",
    "Iteration 1 schedules callback ①. It does not run yet: it waits 1000 ms.",
    "i++ makes i = 1. Callback ② is scheduled.",
    "i++ makes i = 2. Callback ③ is scheduled.",
    "i++ makes i = 3, the condition is false and the loop ends. The callbacks are still waiting.",
    isVar
      ? "1000 ms later every callback reads the same i, which is now 3."
      : "1000 ms later each callback reads its own i: 0, 1 and 2.",
  ];
  const cbs = Math.min(3, Math.max(0, i)); // callbacks scheduled so far
  const varVal = [0, 0, 1, 2, 3, 3][i] as number;
  const born = [0, 2, 3, 4];
  const boxes = isVar
    ? [{ v: varVal, c: 0 }]
    : [0, 1, 2, 3].filter((k) => i >= (born[k] as number)).map((k) => ({ v: k, c: k }));
  const outs = isVar ? ["3", "3", "3"] : ["0", "1", "2"];
  return (
    <div className="d2-col" style={{ gap: 12, paddingTop: 10 }}>
      <Seg
        label="declaration"
        value={mode}
        onChange={(m) => {
          setMode(m);
          setI(0);
        }}
        options={[
          { id: "var", label: "for (var i …)" },
          { id: "let", label: "for (let i …)" },
        ]}
      />
      <div className="d7-lab" style={{ paddingTop: 0 }}>
        <CodeView
          code={codeOf(isVar ? "loopVar" : "loopLet")}
          size="md"
          active={[1, 2, 2, 2, 1, 3][i]}
        />
        <div className="d7-side">
          <div>
            <div className="d7-lbl">
              {isVar ? "one i for the whole loop" : "a fresh i for every iteration"}
            </div>
            <div className="d7-chips">
              {boxes.map((b, k) => (
                <div key={k} className="d7-chip is-link" style={col(b.c)}>
                  i = {b.v}
                </div>
              ))}
            </div>
          </div>
          <div>
            <div className="d7-lbl">callbacks waiting 1000 ms</div>
            <div className="d7-chips" style={{ minHeight: 70 }}>
              {Array.from({ length: cbs }, (_, k) => (
                <div key={k} className="d7-chip is-link" style={col(isVar ? 0 : k)}>
                  {["①", "②", "③"][k]} ➜ i
                </div>
              ))}
            </div>
          </div>
          {i === 5 && <Terminal lines={outs} />}
        </div>
      </div>
      <div className="d7-note" style={{ minHeight: 76 }}>
        {at(notes, i)}
      </div>
      <StepBar index={i} last={5} onIndex={setI} autoMs={1700} />
    </div>
  );
}

/* ───────────────────────── scope map ───────────────────────── */

interface SVarDef {
  n: string;
  kind: "var" | "let" | "const";
  where: string;
}
interface SBoxDef {
  id: string;
  title: string;
  parent?: string;
}
interface Scenario {
  id: string;
  label: string;
  sample: string;
  boxes: SBoxDef[];
  vars: SVarDef[];
  hot: number[];
}

const SCENARIOS: Scenario[] = [
  {
    id: "block",
    label: "inside an if block",
    sample: "scopeBlockVar",
    boxes: [
      { id: "g", title: "Global scope" },
      { id: "b", title: "Block { }", parent: "g" },
    ],
    vars: [
      { n: "x", kind: "var", where: "g" },
      { n: "y", kind: "let", where: "b" },
      { n: "z", kind: "const", where: "b" },
    ],
    hot: [2, 3, 4],
  },
  {
    id: "fn",
    label: "inside a function",
    sample: "scopeMix",
    boxes: [
      { id: "g", title: "Global scope" },
      { id: "f", title: "function scopeExample()", parent: "g" },
      { id: "b", title: "Block { }", parent: "f" },
    ],
    vars: [
      { n: "x", kind: "let", where: "g" },
      { n: "y", kind: "const", where: "f" },
      { n: "z", kind: "var", where: "f" },
      { n: "a", kind: "let", where: "b" },
    ],
    hot: [1, 2, 4, 5],
  },
];

export function ScopeMap() {
  const [sid, setSid] = useState("fn");
  const sc = SCENARIOS.find((s) => s.id === sid) ?? at(SCENARIOS, 0);
  const [pick, setPick] = useState<string | null>(null);
  const [from, setFrom] = useState<string | null>(null);
  const v = sc.vars.find((x) => x.n === pick);
  const visible = (boxId: string): boolean => {
    if (!v) return false;
    let b: string | undefined = boxId;
    while (b) {
      if (b === v.where) return true;
      b = sc.boxes.find((x) => x.id === b)?.parent;
    }
    return false;
  };
  const render = (id: string, depth: number): ReactNode => {
    const b = sc.boxes.find((x) => x.id === id) as SBoxDef;
    const kids = sc.boxes.filter((x) => x.parent === id);
    const mine = sc.vars.filter((x) => x.where === id);
    const here = from === id;
    return (
      <div
        key={id}
        className={`d7-sbox ${v ? (visible(id) ? "is-see" : "is-blind") : ""}`}
        style={here ? { outline: "5px solid var(--primary)", outlineOffset: 3 } : undefined}
        onClick={(e) => {
          e.stopPropagation();
          setFrom(id);
        }}
      >
        <h4>
          {b.title}
          {here ? "  ◀ code runs here" : ""}
        </h4>
        <div className="d7-svars">
          {mine.map((m) => (
            <button
              key={m.n}
              type="button"
              className={`d7-sv ${pick === m.n ? "is-on" : ""}`}
              onClick={(e) => {
                e.stopPropagation();
                setPick(m.n);
              }}
            >
              {m.n}
              <small>
                {m.kind}
                {m.kind === "var" && depth === 1 && sc.id === "fn" ? " · escaped the block" : ""}
                {m.kind === "var" && sc.id === "block" ? " · escaped the block" : ""}
              </small>
            </button>
          ))}
        </div>
        {kids.map((k) => render(k.id, depth + 1))}
      </div>
    );
  };
  let verdict: ReactNode = (
    <span className="d7-wait">
      Pick a variable, then click the box where your code runs. A scope sees its own variables and
      those of every scope around it, never those of a scope inside it.
    </span>
  );
  if (v && from) {
    const ok = visible(from);
    verdict = ok ? (
      <span className="d7-verdict" style={{ color: "var(--c1)" }}>
        ✔ <b>{v.n}</b> is visible here: it lives in this scope or one around it.
      </span>
    ) : (
      <span className="d7-verdict" style={{ color: "var(--primary)" }}>
        ✖ ReferenceError: <b>{v.n}</b> is not defined here: it lives in a scope this code is outside
        of.
      </span>
    );
  } else if (v) {
    verdict = <span className="d7-wait">Now click the box where the code runs.</span>;
  }
  return (
    <div className="d2-col" style={{ gap: 12, paddingTop: 10 }}>
      <Seg
        label="scenario"
        value={sid}
        onChange={(s) => {
          setSid(s);
          setPick(null);
          setFrom(null);
        }}
        options={SCENARIOS.map((s) => ({ id: s.id, label: s.label }))}
      />
      <div className="d7-lab" style={{ paddingTop: 0, gridTemplateColumns: "1fr 1.1fr" }}>
        <CodeView code={codeOf(sc.sample)} size="sm" hot={sc.hot} />
        <div className="d7-side">
          {render("g", 0)}
          <div style={{ minHeight: 70 }}>{verdict}</div>
        </div>
      </div>
    </div>
  );
}

/* ───────────────────────── this ───────────────────────── */

interface ThisCase {
  id: string;
  label: string;
  sample: string;
  line: number;
  out: string[];
  owner: "user" | "window";
  fields: [string, string];
  note: ReactNode;
}

const THIS_CASES: ThisCase[] = [
  {
    id: "m",
    label: "user.greet()",
    sample: "thisMethods",
    line: 12,
    out: ["mona"],
    owner: "user",
    fields: ['fname: "mona"', 'var fname = "ahmed"'],
    note: (
      <>
        A regular method: <code>this</code> is whatever stands <b>before the dot</b> at call time.
      </>
    ),
  },
  {
    id: "a",
    label: "user.greet2()  (arrow)",
    sample: "thisMethods",
    line: 13,
    out: ["mona", "ahmed"],
    owner: "window",
    fields: ['fname: "mona"', 'var fname = "ahmed"'],
    note: (
      <>
        An arrow has no <code>this</code> of its own. It uses the <code>this</code> around where it
        was written: the global one. An object literal is not a scope.
      </>
    ),
  },
  {
    id: "i",
    label: "setInterval(function)",
    sample: "counterBug",
    line: 5,
    out: ["1", "11", "12", "13"],
    owner: "window",
    fields: ["counter: 1", "var counter = 10"],
    note: (
      <>
        The timer calls a plain function, so <code>this</code> is the global object: it counts{" "}
        <b>window.counter</b> (11, 12, 13). <code>obj.counter</code> stays 1.
      </>
    ),
  },
  {
    id: "w",
    label: "…arrow inside the method",
    sample: "counterArrow",
    line: 6,
    out: ["2", "3", "4"],
    owner: "user",
    fields: ["counter: 1", "var counter = 10"],
    note: (
      <>
        The arrow takes <code>this</code> from <code>startCounting</code>, which was called as{" "}
        <code>obj.startCounting()</code>. So <code>this</code> is <b>obj</b>: 2, 3, 4.
      </>
    ),
  },
];

export function ThisBoard() {
  const [id, setId] = useState("m");
  const c = THIS_CASES.find((x) => x.id === id) ?? at(THIS_CASES, 0);
  return (
    <div className="d2-col" style={{ gap: 12, paddingTop: 10 }}>
      <Seg
        label="case"
        value={id}
        onChange={setId}
        options={THIS_CASES.map((x) => ({ id: x.id, label: x.label }))}
      />
      <div className="d7-lab" style={{ paddingTop: 0 }}>
        <CodeView code={codeOf(c.sample)} size="sm" active={c.line} />
        <div className="d7-side">
          <div className="d7-world">
            <div className={`d7-obj ${c.owner === "user" ? "is-this" : ""}`}>
              <h4>
                obj / user
                {c.owner === "user" && <span className="d7-this">this</span>}
              </h4>
              {c.fields[0]}
            </div>
            <div className={`d7-obj ${c.owner === "window" ? "is-this" : ""}`}>
              <h4>
                window
                {c.owner === "window" && <span className="d7-this">this</span>}
              </h4>
              {c.fields[1]}
            </div>
          </div>
          <Terminal lines={c.out} />
        </div>
      </div>
      <div className="d7-note">{c.note}</div>
    </div>
  );
}

/* ───────────────────────── window ───────────────────────── */

export function GlobalBoxes() {
  const [ran, setRan] = useState(false);
  return (
    <div className="d7-lab">
      <div className="d2-col" style={{ gap: 12 }}>
        <CodeView code={codeOf("windowProps")} size="md" hot={ran ? [5, 6, 7] : []} />
        <div className="d2-row">
          <Btn primary onClick={() => setRan(true)}>
            ▶ Run
          </Btn>
          {ran && <Btn onClick={() => setRan(false)}>Reset</Btn>}
        </div>
      </div>
      <div className="d7-side">
        <div className="d7-sbox is-see">
          <h4>window · the global object</h4>
          <div className="d7-svars">
            <span className="d7-sv">x = 1</span>
            <span className="d7-wait">only var lands here</span>
          </div>
        </div>
        <div className="d7-sbox">
          <h4>global lexical scope · not on window</h4>
          <div className="d7-svars">
            <span className="d7-sv">y = 2</span>
            <span className="d7-sv">z = 3</span>
          </div>
        </div>
        {ran && <Terminal lines={outOf("windowProps")} />}
      </div>
    </div>
  );
}

/* ───────────────────────── ?? versus || ───────────────────────── */

const VALUES: { label: string; v: unknown }[] = [
  { label: "0", v: 0 },
  { label: '""', v: "" },
  { label: "false", v: false },
  { label: "NaN", v: NaN },
  { label: "null", v: null },
  { label: "undefined", v: undefined },
  { label: "5", v: 5 },
  { label: '"hi"', v: "hi" },
];
const show = (v: unknown) => (typeof v === "string" ? `"${v}"` : String(v));

export function NullishTable() {
  const [fallback, setFallback] = useState<"10" | '"none"'>("10");
  const fb: unknown = fallback === "10" ? 10 : "none";
  return (
    <div className="d2-col" style={{ gap: 12, paddingTop: 10 }}>
      <Seg
        label="fallback"
        value={fallback}
        onChange={setFallback}
        options={[
          { id: "10", label: "fallback 10" },
          { id: '"none"', label: 'fallback "none"' },
        ]}
      />
      <table className="d7-table">
        <thead>
          <tr>
            <th>value</th>
            <th>value || {fallback}</th>
            <th>value ?? {fallback}</th>
          </tr>
        </thead>
        <tbody>
          {VALUES.map((r) => {
            const a = r.v || fb;
            const b = r.v ?? fb;
            const diff = !Object.is(a, b);
            return (
              <tr key={r.label} className={diff ? "is-diff" : ""}>
                <td>{r.label}</td>
                <td className={a === fb ? "is-bad" : "is-good"}>{show(a)}</td>
                <td className={b === fb ? "is-bad" : "is-good"}>{show(b)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <div className="d7-note">
        <code>||</code> replaces <b>every falsy</b> value. <code>??</code> replaces only{" "}
        <b>null and undefined</b>. Amber rows are where they disagree.
      </div>
    </div>
  );
}

/* ───────────────────────── ?. chain ───────────────────────── */

export function ChainWalk() {
  const [has, setHas] = useState<"yes" | "no">("no");
  const [op, setOp] = useState<"." | "?.">("?.");
  const [i, setI] = useState(0);
  const reset = () => setI(0);
  const addr = has === "yes";
  const fail = !addr && op === ".";
  return (
    <div className="d2-col" style={{ gap: 14, paddingTop: 10 }}>
      <div className="d2-row" style={{ gap: 24 }}>
        <Seg
          label="data"
          value={has}
          onChange={(v) => {
            setHas(v);
            reset();
          }}
          options={[
            { id: "yes", label: "user has an address" },
            { id: "no", label: "user has no address" },
          ]}
        />
        <Seg
          label="operator"
          value={op}
          onChange={(v) => {
            setOp(v);
            reset();
          }}
          options={[
            { id: ".", label: "user.address.city" },
            { id: "?.", label: "user.address?.city" },
          ]}
        />
      </div>
      <div className="d7-chain">
        <div className="d7-link is-good">
          <small>start</small>
          user
        </div>
        {i >= 1 && (
          <>
            <span className="d7-arrow">.address ➜</span>
            <div className={`d7-link ${addr ? "is-good" : ""}`}>
              <small>user.address</small>
              {addr ? '{city: "cairo"}' : "undefined"}
            </div>
          </>
        )}
        {i >= 2 && (
          <>
            <span className="d7-arrow">{op}city ➜</span>
            <div className={`d7-link ${fail ? "is-bad" : "is-good"}`}>
              <small>{fail ? "result" : "result"}</small>
              {addr ? '"cairo"' : fail ? "✖ TypeError" : "undefined"}
            </div>
          </>
        )}
      </div>
      <div className="d7-note" style={{ minHeight: 110 }}>
        {i === 0 && "We start from user. Step through the chain, one link at a time."}
        {i === 1 &&
          (addr
            ? "user.address is an object: the chain can continue."
            : "user.address is undefined: there is nothing to read city from.")}
        {i === 2 &&
          (addr
            ? "Both versions read city: the address exists, so ?. changes nothing."
            : fail
              ? "Reading a property of undefined throws: Cannot read properties of undefined (reading 'city'). Everything after it never runs."
              : "?. sees undefined and stops the whole chain right there. The result is undefined and the program keeps running.")}
      </div>
      <StepBar index={i} last={2} onIndex={setI} autoMs={1500} />
    </div>
  );
}

/* ───────────────────────── array methods, step by step ───────────────────────── */

const ARR = [2, 7, 4, 9, 5];
type Method = "filter" | "map" | "forEach" | "find" | "findIndex" | "some" | "every";

interface Trace {
  i: number;
  ret: string;
  yes: boolean;
}

function trace(m: Method): { trace: Trace[]; result: (k: number) => string } {
  const test = (n: number) => n > 4;
  const t: Trace[] = [];
  for (let i = 0; i < ARR.length; i++) {
    const n = at(ARR, i);
    if (m === "map") t.push({ i, ret: String(n * 2), yes: true });
    else if (m === "forEach") t.push({ i, ret: "undefined", yes: true });
    else t.push({ i, ret: String(test(n)), yes: test(n) });
    if ((m === "find" || m === "findIndex" || m === "some") && test(n)) break;
    if (m === "every" && !test(n)) break;
  }
  const res = (k: number): string => {
    const seen = t.slice(0, k);
    const finished = k >= t.length;
    switch (m) {
      case "filter":
        return `[${seen
          .filter((x) => x.yes)
          .map((x) => at(ARR, x.i))
          .join(", ")}]`;
      case "map":
        return `[${seen.map((x) => x.ret).join(", ")}]`;
      case "forEach":
        return finished ? "undefined" : "…";
      case "find": {
        const hit = seen.find((x) => x.yes);
        return hit ? String(at(ARR, hit.i)) : finished ? "undefined" : "…";
      }
      case "findIndex": {
        const hit = seen.find((x) => x.yes);
        return hit ? String(hit.i) : finished ? "-1" : "…";
      }
      case "some":
        return seen.some((x) => x.yes) ? "true" : finished ? "false" : "…";
      case "every":
        return seen.some((x) => !x.yes) ? "false" : finished ? "true" : "…";
    }
  };
  return { trace: t, result: res };
}

const CALLS: Record<Method, { cb: string; text: ReactNode }> = {
  filter: {
    cb: "n > 4",
    text: "filter keeps the elements whose callback returned true. It visits every element and returns a new array.",
  },
  map: {
    cb: "n * 2",
    text: "map keeps whatever the callback returns, one result per element. The new array always has the same length.",
  },
  forEach: {
    cb: "console.log(n)",
    text: "forEach only runs the callback. It has no result to give back, so it returns undefined.",
  },
  find: {
    cb: "n > 4",
    text: "find returns the first element that passes, and stops looking at once.",
  },
  findIndex: {
    cb: "n > 4",
    text: "findIndex returns the position of the first element that passes (-1 if none), and stops.",
  },
  some: {
    cb: "n > 4",
    text: "some is true as soon as one element passes, so it stops at the first true.",
  },
  every: {
    cb: "n > 4",
    text: "every is false as soon as one element fails, so it stops at the first false.",
  },
};

export function ArrayLab({ methods }: { methods: readonly Method[] }) {
  const [m, setM] = useState<Method>(at(methods, 0));
  const [k, setK] = useState(0);
  const { trace: t, result } = trace(m);
  const call = CALLS[m];
  const finished = k >= t.length;
  return (
    <div className="d2-col" style={{ gap: 14, paddingTop: 10 }}>
      <Seg
        label="method"
        value={m}
        onChange={(v) => {
          setM(v);
          setK(0);
        }}
        options={methods.map((x) => ({ id: x, label: x }))}
      />
      <div className="d7-banner">
        [2, 7, 4, 9, 5].{m}((n) =&gt; {call.cb})
      </div>
      <div className="d7-cells">
        {ARR.map((n, idx) => {
          const tr = t[idx];
          const visited = tr !== undefined && idx < k;
          const now = tr !== undefined && idx === k - 1;
          const skipped = tr === undefined && k > 0 && finished;
          const cls = visited
            ? m === "map" || m === "forEach"
              ? "is-yes"
              : tr.yes
                ? "is-yes"
                : "is-no"
            : "";
          return (
            <div
              key={idx}
              className={`d7-cell ${cls} ${now ? "is-now" : ""} ${skipped ? "is-skip" : ""}`}
            >
              <small>[{idx}]</small>
              {n}
              <em>{visited ? tr.ret : skipped ? "skipped" : ""}</em>
            </div>
          );
        })}
      </div>
      <div className="d7-ret">
        returns: <b>{result(k)}</b>
        {m === "forEach" && k > 0 && (
          <span className="d7-wait" style={{ marginLeft: 24 }}>
            (it printed {ARR.slice(0, Math.min(k, t.length)).join(", ")})
          </span>
        )}
      </div>
      <div className="d7-note" style={{ minHeight: 76 }}>
        {call.text}
      </div>
      <StepBar index={k} last={t.length} onIndex={setK} autoMs={1300} />
    </div>
  );
}

/* ───────────────────────── flat ───────────────────────── */

const NESTED: unknown[] = [1, 3, [4, 5], [6, 7, [10, 11]]];

function Nest({ a, depth, base }: { a: unknown[]; depth: number; base: number }) {
  const level = depth === 1 ? 1 : depth + base;
  return (
    <span className="d7-nest" style={col(level - 1)}>
      {a.map((x, k) =>
        Array.isArray(x) ? (
          <Nest key={k} a={x as unknown[]} depth={depth + 1} base={base} />
        ) : (
          <span key={k}>{String(x)}</span>
        ),
      )}
    </span>
  );
}

export function FlatLab() {
  const [d, setD] = useState<"1" | "2" | "Infinity">("1");
  const depth = d === "Infinity" ? Infinity : Number(d);
  const res = NESTED.flat(depth as 1);
  return (
    <div className="d2-col" style={{ gap: 16, paddingTop: 10 }}>
      <Seg
        label="depth"
        value={d}
        onChange={setD}
        options={[
          { id: "1", label: "flat()  ·  depth 1" },
          { id: "2", label: "flat(2)" },
          { id: "Infinity", label: "flat(Infinity)" },
        ]}
      />
      <div>
        <div className="d7-lbl">the array · each bracket level has its own colour</div>
        <Nest a={NESTED} depth={1} base={0} />
      </div>
      <div>
        <div className="d7-lbl">
          result of arr.flat({d === "1" ? "" : d}) ·{" "}
          {d === "Infinity" ? "no nesting left" : `${d} level${d === "1" ? "" : "s"} unwrapped`}
        </div>
        <Nest a={res as unknown[]} depth={1} base={d === "Infinity" ? 0 : depth} />
      </div>
      <div className="d7-note">
        flat unwraps nested arrays one level per depth. The depth defaults to <b>1</b>, so{" "}
        <code>[10, 11]</code> stays boxed in the first result.
      </div>
    </div>
  );
}

/* ───────────────────────── ES5 → ES6 ───────────────────────── */

export function Upgrade({ rows }: { rows: readonly { old: string; now: string; why: string }[] }) {
  return (
    <table className="d7-table d7-up" style={{ width: "100%" }}>
      <thead>
        <tr>
          <th>before</th>
          <th>ES6</th>
          <th>what you gain</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((r) => (
          <tr key={r.now}>
            <td>{r.old}</td>
            <td>{r.now}</td>
            <td style={{ font: "600 24px var(--font-sans)" }}>{r.why}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
