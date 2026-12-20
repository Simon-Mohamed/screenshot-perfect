import { useMemo, useState } from "react";
import { Callout, Lesson } from "../presentation/lesson-kit";
import { slide } from "../presentation/lesson-helpers";
import type { SlideDefinition } from "../presentation/types";
import { DEMOS, SNIPPETS } from "./day-1-demos";
import {
  applyAssign,
  applyOp,
  CMP_PALETTE,
  EQ_PALETTE,
  explainOp,
  foldPlus,
  LAB_PALETTE,
  lit,
  looseEquals,
  OP,
  runProgram,
  shortCircuit,
  TONUMBER_VALUES,
  TRUTHY_VALUES,
  type AssignOp,
  type Operand,
} from "./day-1-engine";
import { LiveCode, OperatorLab } from "./day-1-labs";
import { Btn, Choice, MemBox, Pill, Seg, StepBar, TraceView } from "./day-1-ui";

const K = {
  p5: "Part 05 · Operators",
  p6: "Part 06 · Coercion & conversion",
  p7: "Part 07 · Operators, continued",
};

const byId = (pal: readonly Operand[], id: string) =>
  (pal.find((p) => p.id === id) ?? pal[0]) as Operand;

function OperatorTypes() {
  const cats = [
    ["Arithmetic", "+  -  *  /  %  **", "7 % 2", "Maths on numbers"],
    ["Assignment", "=  +=  -=  *=", "x += 3", "Store a value"],
    ["Comparison", "<  >  <=  >=  ==  ===", "5 > 3", "Ask yes / no"],
    ["Logical", "&&  ||  !", "true && false", "Combine conditions"],
    ["Other", "typeof  ?:  ,", "typeof 5", "Special jobs"],
  ] as const;
  const [i, setI] = useState(0);
  const c = cats[i] as (typeof cats)[number];
  const r = useMemo(() => {
    const e = c[2];
    return e.startsWith("x +=") ? "x = 5 + 3 → 8" : String(new Function(`return ${e}`)());
  }, [c]);
  return (
    <div className="d1-col">
      <p className="d1-lead">
        An operator works on <b>operands</b>: in <code>5 + 3</code> the operator is <code>+</code>{" "}
        and the operands are 5 and 3.
      </p>
      <div className="d1-row" style={{ gap: 12, flexWrap: "wrap" }}>
        {cats.map(([n], k) => (
          <Choice key={n} on={k === i} onClick={() => setI(k)}>
            {n}
          </Choice>
        ))}
      </div>
      <div className="d1-card is-soft" key={i}>
        <code className="d1-mono" style={{ fontSize: 44, fontWeight: 700 }}>
          {c[1]}
        </code>
        <p className="d1-lead">{c[3]}</p>
        <code className="d1-mono" style={{ fontSize: 34 }}>
          {c[2]} → {r}
        </code>
      </div>
    </div>
  );
}

function PlusLab() {
  return (
    <div className="d1-row" style={{ gap: 40 }}>
      <div className="d1-grow">
        <OperatorLab ops={["+"]} palette={LAB_PALETTE} initial={["5", '"3"']} />
      </div>
      <div className="d1-col" style={{ width: 480 }}>
        <span className="d1-cap">The two rules</span>
        <div className="d1-card">
          <b>1.</b> If either side is a string → join text.
        </div>
        <div className="d1-card">
          <b>2.</b> Otherwise → convert both to numbers and add.
        </div>
        <LiveCode size="sm" code={SNIPPETS.concatNotCoercion.code} />
      </div>
    </div>
  );
}

function MinusLab() {
  const [a, setA] = useState("5");
  const [b, setB] = useState('"3"');
  const va = byId(LAB_PALETTE, a);
  const vb = byId(LAB_PALETTE, b);
  const plus = explainOp("+", va.value, vb.value);
  const minus = explainOp("-", va.value, vb.value);
  const pick = (cur: string, set: (s: string) => void) => (
    <div className="d1-row" style={{ flexWrap: "wrap", gap: 8 }}>
      {LAB_PALETTE.map((p) => (
        <Choice key={p.id} on={p.id === cur} onClick={() => set(p.id)}>
          <code>{p.label}</code>
        </Choice>
      ))}
    </div>
  );
  return (
    <div className="d1-col">
      {pick(a, setA)}
      {pick(b, setB)}
      <div className="d1-row" style={{ gap: 24 }}>
        {[
          ["+", plus],
          ["-", minus],
        ].map(([op, e]) => {
          const x = e as typeof plus;
          return (
            <div key={op as string} className="d1-card d1-grow" style={{ gap: 14 }}>
              <code className="d1-mono" style={{ fontSize: 40, fontWeight: 700 }}>
                {lit(va.value)} {op as string} {lit(vb.value)}
              </code>
              <Pill v={x.result} size="lg" tag />
              <p className="d1-small">{x.rule}</p>
            </div>
          );
        })}
      </div>
      <p className="d1-hint">
        Only <code>+</code> has a text meaning, so only <code>+</code> can join. <code>-</code>,{" "}
        <code>*</code>, <code>/</code> always do maths.
      </p>
    </div>
  );
}

function CoercionSlide() {
  return (
    <div className="d1-row" style={{ gap: 30 }}>
      <div className="d1-col d1-grow">
        <span className="d1-cap">Implicit · JavaScript converts for you</span>
        <LiveCode code={SNIPPETS.implicit.code} />
        <p className="d1-small">
          <code>"5" * 2</code>: the * operator needs numbers, so JavaScript quietly turns "5" into
          5.
        </p>
      </div>
      <div className="d1-col d1-grow">
        <span className="d1-cap">Explicit · you convert on purpose</span>
        <LiveCode code={SNIPPETS.explicit.code} />
        <p className="d1-small">
          Same result, but the reader sees exactly what happens. Prefer this.
        </p>
        <Callout kind="mistake">
          <code>"mona" + " mohamed"</code> is plain joining, not coercion: both sides are already
          strings.
        </Callout>
      </div>
    </div>
  );
}

const MIX: unknown[][] = [
  [1, 2, "3"],
  ["1", 2, 3],
  [1, 2, 3],
  [true, 1, "1"],
];

function LeftToRight() {
  const [k, setK] = useState(0);
  const [shown, setShown] = useState(0);
  const vals = MIX[k] as unknown[];
  const f = useMemo(() => foldPlus(vals), [vals]);
  const expr = vals.map(lit).join(" + ");
  return (
    <div className="d1-col">
      <div className="d1-row" style={{ gap: 12, flexWrap: "wrap" }}>
        {MIX.map((m, i) => (
          <Choice key={i} on={i === k} onClick={() => (setK(i), setShown(0))}>
            <code>{m.map(lit).join(" + ")}</code>
          </Choice>
        ))}
      </div>
      <code className="d1-mono" style={{ fontSize: 48, fontWeight: 700 }}>
        {expr}
      </code>
      <div className="d1-col" style={{ gap: 12 }}>
        {f.steps.slice(0, shown).map((s, i) => (
          <div
            key={i}
            className="d1-row"
            style={{ alignItems: "center", gap: 18, animation: "d1-slide-r .4s both" }}
          >
            <span className="d1-cap">step {i + 1}</span>
            <code className="d1-mono" style={{ fontSize: 36 }}>
              {s.expr}
            </code>
            <span style={{ fontSize: 32 }}>→</span>
            <Pill v={s.value} tag />
          </div>
        ))}
      </div>
      <div className="d1-row">
        <Btn primary disabled={shown >= f.steps.length} onClick={() => setShown((n) => n + 1)}>
          Next +
        </Btn>
        <Btn onClick={() => setShown(0)}>Reset</Btn>
      </div>
      {shown >= f.steps.length && (
        <p className="d1-note">
          Always left to right, one + at a time. The type can change halfway: once a string appears,
          everything after it is joined as text.
        </p>
      )}
    </div>
  );
}

function Passport() {
  const [id, setId] = useState("true");
  const [op, setOp] = useState<"+" | "-">("+");
  const v = byId(LAB_PALETTE, id);
  const others = [OP.n5, OP.s5];
  return (
    <div className="d1-col">
      <p className="d1-lead">
        Every value has a "passport": what it becomes when a number is needed.
      </p>
      <div className="d1-row" style={{ flexWrap: "wrap", gap: 10 }}>
        {[OP.t, OP.f, OP.nul, OP.und, OP.nan].map((p) => (
          <Choice key={p.id} on={p.id === id} onClick={() => setId(p.id)}>
            <code>{p.label}</code>
          </Choice>
        ))}
        <Seg
          label="op"
          value={op}
          onChange={setOp}
          options={[
            { id: "+", label: "+" },
            { id: "-", label: "−" },
          ]}
        />
      </div>
      <div className="d1-card is-soft">
        <span className="d1-cap">As a number, {lit(v.value)} is</span>
        <Pill v={Number(v.value)} size="lg" tag />
      </div>
      <div className="d1-row" style={{ gap: 22 }}>
        {others.map((o) => (
          <div key={o.id} className="d1-card d1-grow">
            <code className="d1-mono" style={{ fontSize: 36 }}>
              {lit(v.value)} {op} {o.label}
            </code>
            <Pill v={applyOp(op, v.value, o.value)} tag />
            <p className="d1-small">{explainOp(op, v.value, o.value).rule}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function Conversion() {
  const [i, setI] = useState(0);
  const v = TONUMBER_VALUES[i] as Operand;
  const n = Number(v.value);
  return (
    <div className="d1-row" style={{ gap: 36 }}>
      <div className="d1-col d1-grow">
        <div className="d1-row" style={{ flexWrap: "wrap", gap: 10 }}>
          {TONUMBER_VALUES.map((t, k) => (
            <Choice key={t.id} on={k === i} onClick={() => setI(k)}>
              <code>{t.label}</code>
            </Choice>
          ))}
        </div>
        <div className="d1-row" style={{ alignItems: "center", gap: 18 }}>
          <code className="d1-mono" style={{ fontSize: 40 }}>
            Number({v.label})
          </code>
          <span style={{ fontSize: 40 }}>→</span>
          <Pill v={n} size="lg" tag />
        </div>
        {Number.isNaN(n) && (
          <Callout kind="mistake">
            NaN means "Not a Number", yet <code>typeof NaN</code> is <code>number</code>. It is also
            never equal to anything, even itself.
          </Callout>
        )}
      </div>
      <div className="d1-col" style={{ width: 520 }}>
        <LiveCode size="sm" code={SNIPPETS.nanSpreads.code} />
        <LiveCode size="sm" code={SNIPPETS.nanNeverEqual.code} />
      </div>
    </div>
  );
}

function PowerComma() {
  const [b, setB] = useState(3);
  const [e, setE] = useState(2);
  return (
    <div className="d1-row" style={{ gap: 40 }}>
      <div className="d1-col d1-grow">
        <span className="d1-cap">** exponent</span>
        <div className="d1-row" style={{ gap: 16, alignItems: "center" }}>
          <input
            className="d1-range"
            type="range"
            min={1}
            max={9}
            value={b}
            aria-label="base"
            onChange={(x) => setB(Number(x.target.value))}
          />
          <input
            className="d1-range"
            type="range"
            min={0}
            max={6}
            value={e}
            aria-label="exponent"
            onChange={(x) => setE(Number(x.target.value))}
          />
        </div>
        <code className="d1-mono" style={{ fontSize: 40 }}>
          {b} ** {e} = {Array.from({ length: e }, () => b).join(" × ") || "1"} = <b>{b ** e}</b>
        </code>
        <p className="d1-small">
          Same as Math.pow({b}, {e}). It is evaluated right to left.
        </p>
      </div>
      <div className="d1-col d1-grow">
        <span className="d1-cap">, comma</span>
        <TraceView demo={DEMOS.comma} size="sm" />
      </div>
    </div>
  );
}

function Falsy() {
  const [placed, setPlaced] = useState<Record<string, boolean>>({});
  const [cur, setCur] = useState(0);
  const item = TRUTHY_VALUES[cur];
  const done = cur >= TRUTHY_VALUES.length;
  const guess = (g: boolean) => {
    if (!item) return;
    setPlaced((p) => ({ ...p, [item.id]: g }));
    setCur((c) => c + 1);
  };
  const right = TRUTHY_VALUES.filter((v) => placed[v.id] === Boolean(v.value)).length;
  return (
    <div className="d1-col">
      <div className="d1-row" style={{ gap: 30, alignItems: "center", minHeight: 150 }}>
        {item ? (
          <>
            <span className="d1-cap">Boolean({item.label}) is…</span>
            <Pill v={item.value} size="lg" />
            <Btn primary onClick={() => guess(true)}>
              truthy
            </Btn>
            <Btn onClick={() => guess(false)}>falsy</Btn>
          </>
        ) : (
          <>
            <p className="d1-lead">
              {right} of {TRUTHY_VALUES.length} correct.
            </p>
            <Btn onClick={() => (setPlaced({}), setCur(0))}>Play again</Btn>
          </>
        )}
      </div>
      <div className="d1-row" style={{ gap: 24 }}>
        {[true, false].map((g) => (
          <div
            key={String(g)}
            className={`d1-card d1-grow ${g ? "is-soft" : ""}`}
            style={{ minHeight: 230 }}
          >
            <span className="d1-cap">{g ? "Truthy" : "Falsy"}</span>
            <div className="d1-row" style={{ flexWrap: "wrap", gap: 10 }}>
              {TRUTHY_VALUES.filter((v) => placed[v.id] === g).map((v) => (
                <span
                  key={v.id}
                  className={`d1-pill d1-pill-sm ${placed[v.id] === Boolean(v.value) ? "" : "is-bad"}`}
                  style={placed[v.id] === Boolean(v.value) ? {} : { borderColor: "var(--primary)" }}
                >
                  <code>{v.label}</code>
                  {done && <span>{placed[v.id] === Boolean(v.value) ? "✓" : "✖"}</span>}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
      {done && (
        <p className="d1-note">
          Only eight values are falsy: <code>false</code>, <code>0</code>, <code>-0</code>,{" "}
          <code>0n</code>, <code>""</code>, <code>null</code>, <code>undefined</code>,{" "}
          <code>NaN</code>. Everything else is truthy, even <code>"0"</code> and <code>" "</code>.
        </p>
      )}
    </div>
  );
}

function Assignment() {
  const ops: AssignOp[] = ["=", "+=", "-=", "*=", "/=", "%=", "**="];
  const [op, setOp] = useState<AssignOp>("+=");
  const [x, setX] = useState(10);
  const [n, setN] = useState(3);
  const next = applyAssign(op, x, n);
  return (
    <div className="d1-col">
      <Seg
        label="operator"
        value={op}
        onChange={setOp}
        options={ops.map((o) => ({ id: o, label: <code>{o}</code> }))}
      />
      <div className="d1-row" style={{ gap: 24, alignItems: "center" }}>
        <span className="d1-cap">x</span>
        <input
          className="d1-range"
          type="range"
          min={1}
          max={20}
          value={x}
          aria-label="x"
          onChange={(e) => setX(Number(e.target.value))}
        />
        <b className="d1-mono" style={{ fontSize: 30 }}>
          {x}
        </b>
        <span className="d1-cap">n</span>
        <input
          className="d1-range"
          type="range"
          min={1}
          max={9}
          value={n}
          aria-label="n"
          onChange={(e) => setN(Number(e.target.value))}
        />
        <b className="d1-mono" style={{ fontSize: 30 }}>
          {n}
        </b>
      </div>
      <div className="d1-row" style={{ gap: 40, alignItems: "center" }}>
        <MemBox name="x (before)" value={x} />
        <code className="d1-mono" style={{ fontSize: 40 }}>
          x {op} {n}
        </code>
        <span style={{ fontSize: 40 }}>→</span>
        <MemBox name="x (after)" value={next} />
      </div>
      {op !== "=" && (
        <p className="d1-note">
          <code>
            x {op} {n}
          </code>{" "}
          is shorthand for{" "}
          <code>
            x = x {op.slice(0, -1)} {n}
          </code>
          .
        </p>
      )}
    </div>
  );
}

function Increment() {
  return (
    <div className="d1-col">
      <TraceView demo={DEMOS.incrementLecture} size="sm" />
      <p className="d1-hint">Before you step: what will the first console.log print?</p>
    </div>
  );
}

function Comparison() {
  return (
    <div className="d1-row" style={{ gap: 36 }}>
      <div className="d1-grow">
        <OperatorLab ops={["<", ">", "<=", ">="]} palette={CMP_PALETTE} initial={['"10"', '"9"']} />
      </div>
      <div className="d1-col" style={{ width: 460 }}>
        <Callout kind="mistake">
          Two strings are compared <b>as text</b>, character by character:{" "}
          <code>"10" &lt; "9"</code> is true because "1" comes before "9". Make one side a number
          and it flips.
        </Callout>
      </div>
    </div>
  );
}

function EqualityGrid() {
  const [mode, setMode] = useState<"==" | "===">("==");
  const [pick, setPick] = useState<[number, number] | null>(null);
  const cell = (a: Operand, b: Operand) =>
    mode === "==" ? looseEquals(a.value, b.value).eq : a.value === b.value;
  const sel = pick
    ? explainOp(
        mode,
        (EQ_PALETTE[pick[0]] as Operand).value,
        (EQ_PALETTE[pick[1]] as Operand).value,
      )
    : null;
  return (
    <div className="d1-row" style={{ gap: 30 }}>
      <div className="d1-col">
        <Seg
          label="mode"
          value={mode}
          onChange={setMode}
          options={[
            { id: "==", label: "==  loose" },
            { id: "===", label: "===  strict" },
          ]}
        />
        <table
          className="d1-mono"
          style={{ borderCollapse: "separate", borderSpacing: 4, fontSize: 22 }}
        >
          <thead>
            <tr>
              <th />
              {EQ_PALETTE.map((c) => (
                <th key={c.id} style={{ fontWeight: 600 }}>
                  {c.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {EQ_PALETTE.map((r, i) => (
              <tr key={r.id}>
                <th style={{ textAlign: "right", paddingRight: 8, fontWeight: 600 }}>{r.label}</th>
                {EQ_PALETTE.map((c, j) => {
                  const t = cell(r, c);
                  return (
                    <td key={c.id}>
                      <button
                        type="button"
                        aria-label={`${r.label} ${mode} ${c.label}: ${t}`}
                        onClick={() => setPick([i, j])}
                        style={{
                          width: 52,
                          height: 40,
                          border: pick?.[0] === i && pick?.[1] === j ? "3px solid var(--ink)" : "0",
                          borderRadius: 8,
                          cursor: "pointer",
                          font: "700 18px var(--font-mono)",
                          background: t ? "var(--primary)" : "var(--muted)",
                          color: t ? "#fff" : "var(--muted-foreground)",
                        }}
                      >
                        {t ? "T" : "·"}
                      </button>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="d1-col d1-grow">
        <p className="d1-lead">Red = true. Tap a cell to see why.</p>
        {sel && pick && (
          <div className="d1-card is-soft" key={`${pick}${mode}`}>
            <code className="d1-mono" style={{ fontSize: 34 }}>
              {(EQ_PALETTE[pick[0]] as Operand).label} {mode}{" "}
              {(EQ_PALETTE[pick[1]] as Operand).label} → {lit(sel.result)}
            </code>
            <p className="d1-small">{sel.rule}</p>
          </div>
        )}
        <Callout kind="tip">
          Use <code>===</code> by default. Reach for <code>==</code> only when you want the
          conversion.
        </Callout>
      </div>
    </div>
  );
}

function Logical() {
  const pool = [OP.t, OP.f, OP.n0, OP.n5, OP.empty, OP.mona, OP.nul, OP.und];
  const [op, setOp] = useState<"&&" | "||">("||");
  const [ids, setIds] = useState<string[]>(["0", '"mona"', "5"]);
  const vals = ids.map((id) => byId(pool, id).value);
  const s = shortCircuit(op, vals);
  return (
    <div className="d1-col">
      <Seg
        label="op"
        value={op}
        onChange={setOp}
        options={[
          { id: "||", label: "|| first truthy" },
          { id: "&&", label: "&& first falsy" },
        ]}
      />
      {ids.map((id, i) => (
        <div key={i} className="d1-row" style={{ gap: 10, flexWrap: "wrap", alignItems: "center" }}>
          <span className="d1-cap" style={{ width: 90 }}>
            operand {i + 1}
          </span>
          {pool.map((p) => (
            <Choice
              key={p.id}
              on={p.id === id}
              onClick={() => setIds((a) => a.map((x, k) => (k === i ? p.id : x)))}
            >
              <code>{p.label}</code>
            </Choice>
          ))}
        </div>
      ))}
      <div className="d1-row" style={{ gap: 14, alignItems: "center" }}>
        {vals.map((v, i) => (
          <span
            key={i}
            className="d1-row"
            style={{ alignItems: "center", gap: 14, opacity: s.marks[i] === "skipped" ? 0.3 : 1 }}
          >
            <Pill v={v} />
            <span className="d1-type">
              {s.marks[i] === "stop"
                ? "stops here"
                : s.marks[i] === "skipped"
                  ? "never read"
                  : "keeps going"}
            </span>
            {i < vals.length - 1 && (
              <code className="d1-mono" style={{ fontSize: 32 }}>
                {op}
              </code>
            )}
          </span>
        ))}
        <span style={{ fontSize: 36 }}>→</span>
        <Pill v={s.result} size="lg" tag />
      </div>
      <p className="d1-note">The result is one of the operands, not always true / false.</p>
    </div>
  );
}

function DefaultValue() {
  const [input, setInput] = useState<string>("Mona");
  const opts: [string, unknown][] = [
    ['"Mona"', "Mona"],
    ['""', ""],
    ["undefined", undefined],
    ["null", null],
  ];
  const [v, setV] = useState<unknown>("Mona");
  const [count, setCount] = useState(false);
  void input;
  return (
    <div className="d1-row" style={{ gap: 36 }}>
      <div className="d1-col d1-grow">
        <span className="d1-cap">Greeting with a fallback</span>
        <div className="d1-row" style={{ gap: 10, flexWrap: "wrap" }}>
          {opts.map(([l, x]) => (
            <Choice key={l} on={v === x} onClick={() => (setV(x), setInput(l))}>
              <code>{l}</code>
            </Choice>
          ))}
        </div>
        <LiveCode
          size="sm"
          code={`var name = ${lit(v)};\nconsole.log("Hello " + (name || "guest"));`}
        />
        <p className="d1-small">
          If name is falsy, <code>||</code> falls back to the default.
        </p>
      </div>
      <div className="d1-col d1-grow">
        <span className="d1-cap">The 0 gotcha</span>
        <Seg
          label="count"
          value={count ? "0" : "5"}
          onChange={(x) => setCount(x === "0")}
          options={[
            { id: "5", label: "count = 5" },
            { id: "0", label: "count = 0" },
          ]}
        />
        <LiveCode size="sm" code={`var count = ${count ? 0 : 5};\nconsole.log(count || 10);`} />
        <Callout kind="mistake">
          <code>0</code> is falsy, so a real zero gets replaced:{" "}
          <code>{SNIPPETS.zeroFallback.code.split("\n")[1]}</code> prints{" "}
          <code>{SNIPPETS.zeroFallback.out[0]}</code>. Check <code>count === undefined</code> when 0
          is valid.
        </Callout>
      </div>
    </div>
  );
}

export const partBSlides: SlideDefinition[] = [
  slide("day-1-operator-types", "Types of operators", (p) => (
    <Lesson {...p} kicker={K.p5} title="Operators and operands">
      <OperatorTypes />
    </Lesson>
  )),
  slide("day-1-plus-rules", "The + operator", (p) => (
    <Lesson {...p} kicker={K.p5} title="The + operator: add or join?">
      <PlusLab />
    </Lesson>
  )),
  slide("day-1-minus-rules", "The - operator", (p) => (
    <Lesson {...p} kicker={K.p5} title="+ and − side by side">
      <MinusLab />
    </Lesson>
  )),
  slide("day-1-coercion", "Coercion", (p) => (
    <Lesson {...p} kicker={K.p6} title="Coercion: implicit and explicit">
      <CoercionSlide />
    </Lesson>
  )),
  slide("day-1-left-to-right", "Evaluation order", (p) => (
    <Lesson {...p} kicker={K.p6} title="Left to right, one + at a time">
      <LeftToRight />
    </Lesson>
  )),
  slide("day-1-coercion-ledger", "Coercion with boolean, undefined, NaN, null", (p) => (
    <Lesson {...p} kicker={K.p6} title="Value passports: boolean, undefined, null, NaN">
      <Passport />
    </Lesson>
  )),
  slide("day-1-minus-traces", "Minus converts to numbers", (p) => (
    <Lesson {...p} kicker={K.p6} title="Number(): see every conversion">
      <Conversion />
    </Lesson>
  )),
  slide("day-1-power-comma", "Exponent and comma operators", (p) => (
    <Lesson {...p} kicker={K.p6} title="Exponent and comma">
      <PowerComma />
    </Lesson>
  )),
  slide("day-1-conversion", "Conversion: prompt and Number", (p) => (
    <Lesson {...p} kicker={K.p6} title="prompt returns text, always">
      <PromptString />
    </Lesson>
  )),
  slide("day-1-falsy", "Falsy values", (p) => (
    <Lesson {...p} kicker={K.p6} title="Truthy or falsy? Play">
      <Falsy />
    </Lesson>
  )),
  slide("day-1-assignment", "Assignment operators", (p) => (
    <Lesson {...p} kicker={K.p7} title="Assignment shortcuts">
      <Assignment />
    </Lesson>
  )),
  slide("day-1-increment", "++ and --", (p) => (
    <Lesson {...p} kicker={K.p7} title="++ and --: before or after?">
      <Increment />
    </Lesson>
  )),
  slide("day-1-comparison", "Comparison operators", (p) => (
    <Lesson {...p} kicker={K.p7} title="Comparison lab">
      <Comparison />
    </Lesson>
  )),
  slide("day-1-equality", "== vs ===", (p) => (
    <Lesson {...p} kicker={K.p7} title="== vs ===: every pair">
      <EqualityGrid />
    </Lesson>
  )),
  slide("day-1-logical", "Logical operators and short-circuiting", (p) => (
    <Lesson {...p} kicker={K.p7} title="Short-circuiting">
      <Logical />
    </Lesson>
  )),
  slide("day-1-default-value", "Short-circuit in practice", (p) => (
    <Lesson {...p} kicker={K.p7} title="Default values with ||">
      <DefaultValue />
    </Lesson>
  )),
];

function PromptString() {
  const [ans, setAns] = useState<string | null>("25");
  const [fix, setFix] = useState(false);
  const code = fix
    ? `var age = Number(prompt("Age?"));\nconsole.log(age + 1);`
    : `var age = prompt("Age?");\nconsole.log(age + 1);`;
  const r = useMemo(() => runPrompt(code, ans), [code, ans]);
  return (
    <div className="d1-col">
      <div className="d1-row" style={{ gap: 10, flexWrap: "wrap", alignItems: "center" }}>
        <span className="d1-cap">User types</span>
        {(["25", "abc", "", null] as (string | null)[]).map((a) => (
          <Choice key={String(a)} on={a === ans} onClick={() => setAns(a)}>
            {a === null ? "Cancel" : a === "" ? "(nothing) OK" : <code>{a}</code>}
          </Choice>
        ))}
        <Seg
          label="code"
          value={fix ? "after" : "before"}
          onChange={(x) => setFix(x === "after")}
          options={[
            { id: "before", label: "Before" },
            { id: "after", label: "After Number()" },
          ]}
        />
      </div>
      <LiveCode code={code} label={fix ? "After" : "Before"} />
      <div className="d1-card is-soft">
        <span className="d1-cap">console.log prints</span>
        <code className="d1-mono" style={{ fontSize: 40 }}>
          {r}
        </code>
      </div>
      <p className="d1-note">
        prompt gives back text (or <code>null</code> on Cancel), so <code>"25" + 1</code> joins into{" "}
        <code>"251"</code>. Number() turns the text into a number first; Number(null) is 0 and an
        empty answer is 0 too.
      </p>
    </div>
  );
}

function runPrompt(code: string, ans: string | null): string {
  const r = runProgram(code, { prompts: [ans] });
  return r.error ?? r.out.join("\n");
}
