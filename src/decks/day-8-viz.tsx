import { useState, type ReactNode } from "react";
import { Btn, CodeView, Seg, StepBar, Terminal } from "./day-1-ui";
import { at, codeOf, col, outOf, sizeFor } from "./day-7-viz";
import { fmt } from "./fmt";
import "./day-7.css";
import "./day-8.css";

/* ───────────────────────── Set: add values and watch ───────────────────────── */

const SET_VALUES: { label: string; v: unknown }[] = [
  { label: "1", v: 1 },
  { label: "2", v: 2 },
  { label: '"1"', v: "1" },
  { label: "true", v: true },
  { label: "NaN", v: NaN },
  { label: "null", v: null },
  { label: "undefined", v: undefined },
];

export function SetLab() {
  const [items, setItems] = useState<unknown[]>([1, 2]);
  const [msg, setMsg] = useState<ReactNode>("Add a value. A Set keeps each value once.");
  const set = new Set(items);
  const add = (label: string, v: unknown) => {
    if (set.has(v)) {
      setMsg(
        <>
          <b>{label}</b> is already in the set: ignored. Size stays <b>{set.size}</b>.
        </>,
      );
      return;
    }
    setItems([...items, v]);
    setMsg(
      <>
        <b>{label}</b> added. Size is now <b>{set.size + 1}</b>.
      </>,
    );
  };
  return (
    <div className="d2-col" style={{ gap: 14, paddingTop: 10 }}>
      <div className="d7-lbl">set.add( … )</div>
      <div className="d7-chips">
        {SET_VALUES.map((x) => (
          <button key={x.label} type="button" className="d1-btn" onClick={() => add(x.label, x.v)}>
            {x.label}
          </button>
        ))}
        <Btn
          onClick={() => {
            setItems([]);
            setMsg("set.clear() empties it.");
          }}
        >
          clear()
        </Btn>
      </div>
      <div>
        <div className="d7-lbl">the set · size {set.size}</div>
        <div className="d7-chips" style={{ minHeight: 76 }}>
          {[...set].map((v, k) => (
            <div key={`${k}-${fmt(v, false)}`} className="d7-chip is-link" style={col(k)}>
              {fmt(v, false)}
            </div>
          ))}
          {set.size === 0 && <span className="d7-wait">Set(0) {"{}"}</span>}
        </div>
      </div>
      <div className="d7-note" style={{ minHeight: 76 }}>
        {msg} Try <b>1</b> and <b>"1"</b> (different types), or <b>NaN</b> twice.
      </div>
    </div>
  );
}

/* ───────────────────────── Set algebra ───────────────────────── */

type SetOp = "union" | "intersection" | "difference" | "differenceBA" | "symmetric";
const A = [1, 2, 3];
const B = [3, 4, 5];

export function SetOps() {
  const [op, setOp] = useState<SetOp>("union");
  const inA = (n: number) => A.includes(n);
  const inB = (n: number) => B.includes(n);
  const all = [...new Set([...A, ...B])];
  const keep = (n: number): boolean =>
    op === "union"
      ? true
      : op === "intersection"
        ? inA(n) && inB(n)
        : op === "difference"
          ? inA(n) && !inB(n)
          : op === "differenceBA"
            ? inB(n) && !inA(n)
            : inA(n) !== inB(n);
  const result = all.filter(keep);
  const code: Record<SetOp, string> = {
    union: "setA.union(setB)",
    intersection: "setA.intersection(setB)",
    difference: "setA.difference(setB)",
    differenceBA: "setB.difference(setA)",
    symmetric: "setA.symmetricDifference(setB)",
  };
  const note: Record<SetOp, string> = {
    union: "Everything that is in A or in B (3 appears once).",
    intersection: "Only what A and B share.",
    difference: "What is in A and not in B.",
    differenceBA: "The other way round: in B and not in A. The order matters.",
    symmetric: "In A or in B, but not in both.",
  };
  return (
    <div className="d2-col" style={{ gap: 14, paddingTop: 10 }}>
      <Seg
        label="operation"
        value={op}
        onChange={setOp}
        options={[
          { id: "union", label: "union" },
          { id: "intersection", label: "intersection" },
          { id: "difference", label: "A − B" },
          { id: "differenceBA", label: "B − A" },
          { id: "symmetric", label: "symmetric" },
        ]}
      />
      <div className="d7-banner">{code[op]}</div>
      {(
        [
          ["setA", A],
          ["setB", B],
        ] as const
      ).map(([name, arr]) => (
        <div key={name}>
          <div className="d7-lbl">{name}</div>
          <div className="d7-chips">
            {arr.map((n) => (
              <div
                key={n}
                className={`d7-chip ${keep(n) ? "is-link" : "is-unused"}`}
                style={col(inA(n) && inB(n) ? 2 : name === "setA" ? 0 : 3)}
              >
                {n}
              </div>
            ))}
          </div>
        </div>
      ))}
      <div className="d7-ret">
        result:{" "}
        <b>
          Set({result.length}) {`{${result.join(", ")}}`}
        </b>
      </div>
      <div className="d7-note">{note[op]}</div>
    </div>
  );
}

/* ───────────────────────── object ⇄ entries ⇄ Map ───────────────────────── */

interface Conv {
  id: string;
  label: string;
  code: string;
  from: "obj" | "entries" | "map";
  to: "obj" | "entries" | "map" | "keys" | "values";
  run: () => unknown;
  note: ReactNode;
}

const user = { name: "omar", age: 20 };
const entries = Object.entries(user);
const map = new Map(entries);

const CONVS: Conv[] = [
  {
    id: "keys",
    label: "keys",
    code: "Object.keys(user)",
    from: "obj",
    to: "keys",
    run: () => Object.keys(user),
    note: <>An array of the property names.</>,
  },
  {
    id: "values",
    label: "values",
    code: "Object.values(user)",
    from: "obj",
    to: "values",
    run: () => Object.values(user),
    note: <>An array of the property values.</>,
  },
  {
    id: "entries",
    label: "entries",
    code: "Object.entries(user)",
    from: "obj",
    to: "entries",
    run: () => Object.entries(user),
    note: (
      <>
        An array of <b>[key, value]</b> pairs.
      </>
    ),
  },
  {
    id: "tomap",
    label: "→ Map",
    code: "new Map(Object.entries(user))",
    from: "entries",
    to: "map",
    run: () => new Map(Object.entries(user)),
    note: <>A Map is built from an array of pairs.</>,
  },
  {
    id: "fromentries",
    label: "entries → object",
    code: "Object.fromEntries(entries)",
    from: "entries",
    to: "obj",
    run: () => Object.fromEntries(entries),
    note: <>The reverse of Object.entries.</>,
  },
  {
    id: "frommap",
    label: "Map → object",
    code: "Object.fromEntries(map)",
    from: "map",
    to: "obj",
    run: () => Object.fromEntries(map),
    note: (
      <>
        A Map is iterable, so it works directly (or <b>[...map]</b>).
      </>
    ),
  },
];

export function Convert() {
  const [id, setId] = useState("entries");
  const c = CONVS.find((x) => x.id === id) ?? at(CONVS, 0);
  const boxes: { id: "obj" | "entries" | "map"; title: string; v: unknown }[] = [
    { id: "obj", title: "user (object)", v: user },
    { id: "entries", title: "entries (array of pairs)", v: entries },
    { id: "map", title: "map (Map)", v: map },
  ];
  return (
    <div className="d2-col" style={{ gap: 14, paddingTop: 10 }}>
      <Seg
        label="conversion"
        value={id}
        onChange={setId}
        options={CONVS.map((x) => ({ id: x.id, label: x.label }))}
      />
      <div className="d7-banner">{c.code}</div>
      <div className="d8-conv">
        {boxes.map((b) => (
          <div
            key={b.id}
            className={`d8-box ${c.from === b.id ? "is-from" : ""} ${c.to === b.id ? "is-to" : ""}`}
          >
            <h4>{b.title}</h4>
            {fmt(b.v, false)}
          </div>
        ))}
      </div>
      <div className="d7-ret">
        returns: <b>{fmt(c.run(), false)}</b>
      </div>
      <div className="d7-note">{c.note}</div>
    </div>
  );
}

/* ───────────────────────── the event loop, frame by frame ───────────────────────── */

export interface LFrame {
  line?: number;
  stack: string[];
  web: string[];
  queue: string[];
  out: string[];
  note: ReactNode;
}

export function TimerLoop({ sample, frames }: { sample: string; frames: readonly LFrame[] }) {
  const [i, setI] = useState(0);
  const f = at(frames, Math.min(i, frames.length - 1));
  const code = codeOf(sample);
  return (
    <div className="d2-col" style={{ gap: 12, paddingTop: 10 }}>
      <div className="d7-lab" style={{ paddingTop: 0, gridTemplateColumns: "1fr 1.25fr" }}>
        <CodeView code={code} size={sizeFor(code)} active={f.line} />
        <div className="d7-side">
          <div className="d8-panels">
            <div className="d8-panel d8-stack">
              <h4 style={{ order: 99 }}>Call stack</h4>
              {f.stack.map((s) => (
                <div key={s} className="d8-item" style={col(0)}>
                  {s}
                </div>
              ))}
            </div>
            <div className="d8-panel">
              <h4>Timers (browser)</h4>
              {f.web.map((s) => (
                <div key={s} className="d8-item" style={col(2)}>
                  {s}
                </div>
              ))}
            </div>
            <div className="d8-panel">
              <h4>Callback queue</h4>
              {f.queue.map((s) => (
                <div key={s} className="d8-item" style={col(1)}>
                  {s}
                </div>
              ))}
            </div>
          </div>
          <Terminal lines={f.out} />
        </div>
      </div>
      <div className="d7-note" style={{ minHeight: 76 }}>
        {f.note}
      </div>
      <StepBar index={i} last={frames.length - 1} onIndex={setI} autoMs={1900} />
    </div>
  );
}

/* ───────────────────────── a promise settling ───────────────────────── */

export function PromiseLab() {
  const [success, setSuccess] = useState<"true" | "false">("true");
  const [i, setI] = useState(0);
  const ok = success === "true";
  const sample = ok ? "promiseOk" : "promiseFail";
  const settled = i >= 2;
  const notes = [
    "new Promise runs the executor at once. It starts a 1000 ms timer and returns. The promise is pending.",
    "1000 ms are still counting. The promise stays pending: nobody knows the result yet.",
    ok
      ? 'The timer fired and the code called resolve("it worked!"). The promise is fulfilled, and its value is stored.'
      : 'The timer fired and the code called reject("it fail!"). The promise is rejected, and its reason is stored.',
    ok
      ? ".then receives the value and runs. .catch is skipped because nothing failed."
      : ".then is skipped (no value to give). .catch receives the reason and runs.",
  ];
  return (
    <div className="d2-col" style={{ gap: 14, paddingTop: 10 }}>
      <Seg
        label="outcome"
        value={success}
        onChange={(v) => {
          setSuccess(v);
          setI(0);
        }}
        options={[
          { id: "true", label: "success = true" },
          { id: "false", label: "success = false" },
        ]}
      />
      <div className="d8-state">
        <div className={`d8-st is-pending ${i < 2 ? "is-on" : ""}`}>⏳ pending</div>
        <span className="d7-arrow">➜</span>
        <div className={`d8-st is-ok ${settled && ok ? "is-on" : ""}`}>✔ fulfilled</div>
        <span className="d7-wait">or</span>
        <div className={`d8-st is-err ${settled && !ok ? "is-on" : ""}`}>✖ rejected</div>
      </div>
      <div className="d7-row" style={{ gap: 18 }}>
        {(
          [
            [".then((x) => console.log(x))", ok],
            [".catch((err) => console.log(err))", !ok],
          ] as const
        ).map(([label, runs]) => (
          <div key={label} className={`d7-link ${i >= 3 ? (runs ? "is-good" : "is-skip") : ""}`}>
            <small>{i >= 3 ? (runs ? "runs" : "skipped") : "waiting"}</small>
            {label}
          </div>
        ))}
      </div>
      {i >= 3 && <Terminal lines={outOf(sample)} />}
      <div className="d7-note" style={{ minHeight: 76 }}>
        {at(notes, i)}
      </div>
      <StepBar index={i} last={3} onIndex={setI} autoMs={1800} />
    </div>
  );
}

/* ───────────────────────── a .then / .catch / .finally chain ───────────────────────── */

interface ChainLink {
  kind: "source" | "then" | "catch" | "finally";
  code: string;
}
const CHAIN: ChainLink[] = [
  { kind: "source", code: "fetch(url)" },
  { kind: "then", code: ".then((res) => { if (!res.ok) throw …; return res.json(); })" },
  { kind: "then", code: ".then((data) => render(data))" },
  { kind: "catch", code: ".catch((err) => console.log(err.message))" },
  { kind: "finally", code: ".finally(() => hideSpinner())" },
];

const FAILS: { id: string; label: string; at: number; why: string }[] = [
  { id: "none", label: "everything works", at: -1, why: "" },
  { id: "net", label: "network error", at: 0, why: "the request itself failed" },
  {
    id: "404",
    label: "404, throw in then",
    at: 1,
    why: 'the first .then threw Error("Country Not found")',
  },
  { id: "bug", label: "bug in render", at: 2, why: "render(data) threw an error" },
];

export function ChainFlow() {
  const [fid, setFid] = useState("404");
  const [i, setI] = useState(0);
  const fail = FAILS.find((x) => x.id === fid) ?? at(FAILS, 0);
  // Compute what every link does.
  let rejected = false;
  const res = CHAIN.map((l, k) => {
    if (l.kind === "source") {
      rejected = fail.at === 0;
      return rejected ? "threw" : "ran";
    }
    if (l.kind === "then") {
      if (rejected) return "skip";
      if (fail.at === k) {
        rejected = true;
        return "threw";
      }
      return "ran";
    }
    if (l.kind === "catch") {
      if (!rejected) return "skip";
      rejected = false;
      return "ran";
    }
    return "ran";
  });
  const label = (r: string) => (r === "ran" ? "✔ ran" : r === "threw" ? "✖ failed" : "⤼ skipped");
  const noteFor = (k: number): ReactNode => {
    const l = at(CHAIN, k);
    const r = at(res, k);
    if (l.kind === "source")
      return r === "threw"
        ? "fetch rejects: the promise is rejected."
        : "fetch resolves with a Response object.";
    if (l.kind === "then")
      return r === "skip"
        ? "The promise is rejected, so this .then is skipped. The rejection moves on to the next link."
        : r === "threw"
          ? `This link failed: ${fail.why}. The promise becomes rejected.`
          : "This link ran and passed its result to the next one.";
    if (l.kind === "catch")
      return r === "ran"
        ? "A rejection reached .catch. It handles it, and the chain is healthy again."
        : "Nothing failed, so .catch is skipped.";
    return ".finally runs either way, success or failure. It gets no value.";
  };
  return (
    <div className="d2-col" style={{ gap: 12, paddingTop: 10 }}>
      <Seg
        label="what goes wrong"
        value={fid}
        onChange={(v) => {
          setFid(v);
          setI(0);
        }}
        options={FAILS.map((x) => ({ id: x.id, label: x.label }))}
      />
      <div className="d8-rows">
        {CHAIN.map((l, k) => {
          const r = at(res, k);
          const shown = k <= i;
          return (
            <div key={k} className="d8-crow">
              <div
                className={`d7-link ${shown ? (r === "threw" ? "is-bad" : r === "skip" ? "is-skip" : "is-good") : ""}`}
              >
                {l.code}
              </div>
              <span
                className={`d8-stat ${shown ? `is-${r === "ran" ? "ran" : r === "threw" ? "threw" : "skip"}` : ""}`}
              >
                {shown ? label(r) : ""}
              </span>
            </div>
          );
        })}
      </div>
      <div className="d7-note" style={{ minHeight: 76 }}>
        {noteFor(i)}
      </div>
      <StepBar index={i} last={CHAIN.length - 1} onIndex={setI} autoMs={1700} />
    </div>
  );
}
