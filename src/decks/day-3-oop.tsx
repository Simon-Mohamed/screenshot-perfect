import { useMemo, useState, type ReactNode } from "react";
import { Callout, Lesson, PartOpener } from "../presentation/lesson-kit";
import { slide } from "../presentation/lesson-helpers";
import type { SlideDefinition } from "../presentation/types";
import { Btn, Choice, CodeView, Seg, StepBar, Terminal } from "./day-1-ui";
import { Card, Live } from "./day-2-ui";
import type { Frame } from "./day-2-walk";
import { Steps } from "./day-3-parts";
import {
  FULL_CODE,
  FULL_WORLD,
  POLY_BASE,
  SIMPLE_WORLD,
  WORLD_CODE,
  assignTrace,
  blueprintTrace,
  ctorInheritTrace,
  ctorMethodsTrace,
  ctorRestoreTrace,
  fullTrace,
  polyWorld,
  protoInheritTrace,
  protoIntroTrace,
  shadowTrace,
  twoThingsTrace,
  type AssignMode,
  type CallMode,
  type CtorMode,
  type LookupWorld,
} from "./day-3-oop-traces";
import { ProtoDiagram, ProtoLegend, capture, runEnv, trace, type Traced } from "./day-3-proto";
import { run3, show } from "./day-3-run";
import { CallView } from "./day-3-walks";
import "./day-3.css";

const K = "Part 07 · Object-oriented programming";

/* ───────── walk with a bigger diagram stage ───────── */

function PWalk({
  code,
  frames,
  xs = false,
}: {
  code: string;
  frames: readonly Frame[];
  xs?: boolean;
}) {
  const [i, setI] = useState(0);
  const f = frames[Math.min(i, frames.length - 1)] as Frame;
  return (
    <div className="d2-col" style={{ gap: 10 }}>
      <div className="d2-row" style={{ alignItems: "flex-start", gap: 24 }}>
        <div className={xs ? "d3-xs" : ""} style={{ width: xs ? 640 : 660, flex: "none" }}>
          <CodeView code={code} active={f.line} size="sm" />
        </div>
        <div className="d2-stage d2-grow" key={i}>
          {f.view}
        </div>
      </div>
      <p className="d1-note" key={`n${i}`}>
        {f.note}
      </p>
      <StepBar index={i} last={frames.length - 1} onIndex={setI} autoMs={3500} />
    </div>
  );
}

function TraceWalk({ t, xs }: { t: Traced; xs?: boolean }) {
  return <PWalk code={t.code} frames={t.frames} {...(xs ? { xs } : {})} />;
}

function ModeWalk<T extends string>({
  modes,
  make,
  initial,
  xs,
}: {
  modes: { id: T; label: string }[];
  make: (m: T) => Traced;
  initial: T;
  xs?: boolean;
}) {
  const [m, setM] = useState<T>(initial);
  const t = useMemo(() => make(m), [m, make]);
  return (
    <div className="d2-col" style={{ gap: 10 }}>
      <Seg label="version" value={m} onChange={setM} options={modes} />
      <TraceWalk key={m} t={t} {...(xs ? { xs } : {})} />
    </div>
  );
}

/* ───────── 01 intro: data + behavior ───────── */

const CARDS = {
  student: {
    label: "Student",
    code: `var student = {
    name: "Ahmed",
    grade: 3,
    study: function () {
        console.log(this.name + " studies");
    },
    introduce: function () {
        console.log("Hi, I'm " + this.name);
    }
};`,
    data: ["name", "grade"],
    acts: ["study", "introduce"],
    obj: "student",
  },
  bank: {
    label: "Bank account",
    code: `var account = {
    owner: "Mona",
    balance: 1000,
    deposit: function (n) {
        this.balance += n;
    },
    show: function () {
        console.log(this.owner + ": " + this.balance);
    }
};`,
    data: ["owner", "balance"],
    acts: ["deposit", "show"],
    obj: "account",
  },
} as const;

function IntroCard() {
  const [k, setK] = useState<keyof typeof CARDS>("student");
  const [lines, setLines] = useState<string[]>([]);
  const c = CARDS[k];
  const call = (a: string) => {
    const stmt = `${c.obj}.${a}(${a === "deposit" ? "250" : ""});`;
    const r = run3(`${c.code}\n${stmt}\nconsole.log(${c.obj}.${c.data[c.data.length - 1]});`);
    setLines([stmt, ...r.out]);
  };
  const vals = run3(
    `${c.code}\nconsole.log(${c.data.map((d) => `${c.obj}.${d}`).join(", ")});`,
  ).out[0]!.split(" ");
  return (
    <div className="d2-row" style={{ gap: 36, alignItems: "flex-start" }}>
      <div className="d2-col d3-xs" style={{ width: 640 }}>
        <Seg
          label="object"
          value={k}
          onChange={(v) => (setK(v), setLines([]))}
          options={Object.entries(CARDS).map(([id, v]) => ({
            id: id as keyof typeof CARDS,
            label: v.label,
          }))}
        />
        <CodeView code={c.code} size="sm" hot={k === "student" ? [2, 3] : [2, 3]} />
      </div>
      <div className="d2-col d2-grow" style={{ gap: 14 }}>
        <div className="d3-obj" style={{ borderColor: "var(--primary)", width: 600 }}>
          <span className="d1-cap" style={{ color: "var(--primary)" }}>
            {c.label} object
          </span>
          <span className="d1-cap">Data (properties): what it knows</span>
          {c.data.map((d, i) => (
            <div key={d} className="d3-kv">
              <code className="is-key">{d}:</code>
              <code>{vals[i]}</code>
            </div>
          ))}
          <span className="d1-cap">Behavior (methods): what it can do. Press one!</span>
          <div className="d2-row">
            {c.acts.map((a) => (
              <Btn key={a} primary onClick={() => call(a)}>
                {c.obj}.{a}()
              </Btn>
            ))}
          </div>
        </div>
        <Terminal lines={lines} empty="press a method" />
      </div>
    </div>
  );
}

/* ───────── 02b: method count slider ───────── */

function countFns(n: number, inside: boolean): number {
  const r = runEnv(
    inside
      ? `function S(name) { this.name = name; this.study = function () {}; }
var all = []; for (var i = 0; i < ${n}; i++) { all.push(new S("s" + i)); }
var seen = []; for (var j = 0; j < all.length; j++) { if (seen.indexOf(all[j].study) < 0) { seen.push(all[j].study); } }`
      : `function S(name) { this.name = name; }
S.prototype.study = function () {};
var all = []; for (var i = 0; i < ${n}; i++) { all.push(new S("s" + i)); }
var seen = []; for (var j = 0; j < all.length; j++) { if (seen.indexOf(all[j].study) < 0) { seen.push(all[j].study); } }`,
    ["seen.length"],
  );
  return r.vals[0] as number;
}

function MethodCount() {
  const [n, setN] = useState(4);
  const a = countFns(n, true);
  const b = countFns(n, false);
  const chips = (k: number) => (
    <div className="d2-row" style={{ flexWrap: "wrap", gap: 8 }}>
      {Array.from({ length: k }, (_, i) => (
        <span
          key={i}
          className="d3-status"
          style={{ background: `hsl(${(i * 47) % 360} 65% 40%)`, animation: "d1-pop 0.3s both" }}
        >
          ƒ
        </span>
      ))}
    </div>
  );
  return (
    <div className="d2-col" style={{ gap: 18 }}>
      <div className="d2-row">
        <span className="d1-cap">students created</span>
        <input
          type="range"
          min={1}
          max={12}
          value={n}
          onChange={(e) => setN(+e.target.value)}
          style={{ width: 360 }}
        />
        <b style={{ fontSize: 40 }}>{n}</b>
      </div>
      <div className="d2-row" style={{ gap: 28, alignItems: "stretch" }}>
        <Card tone="ghost">
          <b style={{ fontSize: 28 }}>this.study = function … (inside the constructor)</b>
          {chips(a)}
          <p className="d1-small">
            <b>{a}</b> function objects for {n} students. Each instance owns its copy.
          </p>
        </Card>
        <Card tone="soft">
          <b style={{ fontSize: 28 }}>Student.prototype.study = function … </b>
          {chips(b)}
          <p className="d1-small">
            <b>{b}</b> function object for {n} students, shared through the prototype.
          </p>
        </Card>
      </div>
      <Callout kind="tip">
        Counted by really building the students and comparing their <code>study</code> functions.
      </Callout>
    </div>
  );
}

/* ───────── 03: own vs prototype ───────── */

function Inspector() {
  const props = ["name", "study", "constructor", "toString", "age"] as const;
  const [p, setP] = useState<(typeof props)[number]>("name");
  const env = useMemo(
    () =>
      runEnv(
        WORLD_CODE,
        SIMPLE_WORLD.specs.map((s) => s.expr),
      ),
    [],
  );
  const own = runEnv(WORLD_CODE, [`student1.hasOwnProperty("${p}")`, `"${p}" in student1`]).vals;
  const chain = [env.vals[0], env.vals[1], env.vals[2]] as object[];
  const where = chain.findIndex((o) => Object.prototype.hasOwnProperty.call(o, p));
  const labels = ["student1", "Student.prototype", "Object.prototype"];
  const specs = SIMPLE_WORLD.specs.map((s) => (s.label === labels[where] ? { ...s, hl: [p] } : s));
  const marks = where >= 0 ? { [labels[where] as string]: "hit" as const } : {};
  const d = capture(specs, env.vals, marks, 390);
  return (
    <div className="d2-row" style={{ gap: 28, alignItems: "flex-start" }}>
      <div className="d2-col" style={{ width: 600, flex: "none" }}>
        <div className="d3-xs">
          <CodeView code={WORLD_CODE} size="sm" />
        </div>
        <span className="d1-cap">pick a property</span>
        <div className="d2-row" style={{ flexWrap: "wrap", gap: 8 }}>
          {props.map((x) => (
            <Choice key={x} on={p === x} onClick={() => setP(x)}>
              <code style={{ fontSize: 22 }}>{x}</code>
            </Choice>
          ))}
        </div>
      </div>
      <div className="d3p-wrap">
        <ProtoDiagram d={d} />
        <ProtoLegend />
        <Terminal
          lines={[
            `student1.hasOwnProperty("${p}")  →  ${String(own[0])}`,
            `"${p}" in student1  →  ${String(own[1])}`,
            where < 0 ? "found nowhere on the chain" : `lives on: ${labels[where]}`,
          ]}
        />
      </div>
    </div>
  );
}

/* ───────── 04: animated lookup ───────── */

interface LookOpt {
  id: string;
  label: string;
  stmt: string;
  prop: string;
}

export function lookupFrames(
  world: LookupWorld,
  opt: LookOpt,
): { code: string; frames: Frame[]; out: string[] } {
  const { vals } = runEnv(
    world.code,
    world.specs.map((s) => s.expr),
  );
  const at = (l: string) => vals[world.specs.findIndex((s) => s.label === l)];
  const chain = world.chain.map(at);
  chain.forEach((o, i) => {
    if (i < chain.length - 1 && Object.getPrototypeOf(o as object) !== chain[i + 1])
      throw new Error(`broken chain at ${world.chain[i]}`);
  });
  const has = (o: unknown) => o !== null && Object.prototype.hasOwnProperty.call(o, opt.prop);
  const found = chain.findIndex(has);
  const code = `${world.code}\n${opt.stmt}`;
  const line = code.split("\n").length;
  const out = runEnv(code, []).out;
  const frames: Frame[] = [];
  const last = found >= 0 ? found : chain.length - 1;
  for (let i = 0; i <= last; i++) {
    const marks: Record<string, "miss" | "check" | "hit"> = {};
    for (let j = 0; j < i; j++) marks[world.chain[j] as string] = "miss";
    const label = world.chain[i] as string;
    marks[label] = i === found ? "hit" : i === chain.length - 1 ? "miss" : "check";
    const specs = world.specs.map((s) =>
      s.label === label && i === found ? { ...s, hl: [opt.prop] } : s,
    );
    const note =
      i === found
        ? `Found "${opt.prop}" on ${label}. The search stops here: nothing further is checked.`
        : label === "null"
          ? "[[Prototype]] is null: the end of the chain. Nothing was found, so the result is undefined."
          : i === 0
            ? `Step 1: look inside ${label} itself. Does it own "${opt.prop}"? No.`
            : `Not on ${world.chain[i - 1]}. Follow its [[Prototype]] to ${label}. Own "${opt.prop}" here? No.`;
    frames.push({
      line,
      note,
      view: (
        <div className="d3p-wrap">
          <ProtoDiagram d={capture(specs, vals, marks, world.height)} />
          <ProtoLegend />
          {i === last && out.length > 0 && (
            <div className="d3-result">
              <span>output</span>
              <code>{out.join("  ·  ")}</code>
            </div>
          )}
        </div>
      ),
    });
  }
  return { code, frames, out };
}

export const LOOK_SIMPLE: LookOpt[] = [
  { id: "name", label: "student1.name", stmt: "console.log(student1.name);", prop: "name" },
  { id: "study", label: "student1.study()", stmt: "student1.study();", prop: "study" },
  {
    id: "has",
    label: "student1.hasOwnProperty()",
    stmt: 'console.log(student1.hasOwnProperty("name"));',
    prop: "hasOwnProperty",
  },
  {
    id: "str",
    label: "student1.toString()",
    stmt: "console.log(student1.toString());",
    prop: "toString",
  },
  { id: "fly", label: "student1.fly", stmt: "console.log(student1.fly);", prop: "fly" },
];
export const LOOK_FULL: LookOpt[] = [
  { id: "grade", label: "student1.grade", stmt: "console.log(student1.grade);", prop: "grade" },
  { id: "study", label: "student1.study()", stmt: "student1.study();", prop: "study" },
  { id: "intro", label: "student1.introduce()", stmt: "student1.introduce();", prop: "introduce" },
  {
    id: "str",
    label: "student1.toString()",
    stmt: "console.log(student1.toString());",
    prop: "toString",
  },
  { id: "fly", label: "student1.fly", stmt: "console.log(student1.fly);", prop: "fly" },
];

function LookupLab({
  world,
  options,
  xs,
}: {
  world: LookupWorld;
  options: LookOpt[];
  xs?: boolean;
}) {
  const [id, setId] = useState((options[0] as LookOpt).id);
  const opt = options.find((o) => o.id === id) as LookOpt;
  const r = useMemo(() => lookupFrames(world, opt), [world, opt]);
  return (
    <div className="d2-col" style={{ gap: 8 }}>
      <Seg
        label="lookup"
        value={id}
        onChange={setId}
        options={options.map((o) => ({ id: o.id, label: o.label }))}
      />
      <PWalk
        key={`${id}-${world.code.length}`}
        code={r.code}
        frames={r.frames}
        {...(xs ? { xs } : {})}
      />
    </div>
  );
}

function PolyLab() {
  const modes = [
    {
      id: "p",
      label: "person1.introduce()",
      chain: "person",
      removed: false,
      stmt: "person1.introduce();",
    },
    {
      id: "s",
      label: "student1.introduce()",
      chain: "student",
      removed: false,
      stmt: "student1.introduce();",
    },
    {
      id: "r",
      label: "student1.introduce() after the override is deleted",
      chain: "student",
      removed: true,
      stmt: "student1.introduce();",
    },
  ] as const;
  const [id, setId] = useState<"p" | "s" | "r">("s");
  const m = modes.find((x) => x.id === id) as (typeof modes)[number];
  const r = useMemo(
    () =>
      lookupFrames(polyWorld(m.chain, m.removed), {
        id,
        label: "",
        stmt: m.stmt,
        prop: "introduce",
      }),
    [m, id],
  );
  return (
    <div className="d2-col" style={{ gap: 8 }}>
      <Seg
        label="call"
        value={id}
        onChange={setId}
        options={modes.map((x) => ({ id: x.id, label: x.label }))}
      />
      <PWalk key={id} code={r.code} frames={r.frames} xs />
    </div>
  );
}

/* ───────── knowledge checks that really run ───────── */

function PredictCode({ code, options, why }: { code: string; options: string[]; why: string }) {
  const [pick, setPick] = useState<string | null>(null);
  const real = useMemo(() => run3(code).out.join(" "), [code]);
  return (
    <div className="d2-row" style={{ gap: 28, alignItems: "stretch" }}>
      <div className="d3-xs" style={{ width: 700, flex: "none" }}>
        <CodeView code={code} size="sm" />
      </div>
      <div className="d2-col d2-grow">
        <Callout kind="predict">Predict the output, then check.</Callout>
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
          <Card tone="soft">
            <b style={{ fontSize: 28 }}>
              {pick === real ? "Correct!" : `Not quite: it prints ${real}.`}
            </b>
            <p className="d1-small">{why}</p>
          </Card>
        )}
      </div>
    </div>
  );
}

export const PREDICT_OOP = {
  chain: {
    code: `${WORLD_CODE}
console.log(student1.hasOwnProperty("study"));
console.log("study" in student1);`,
    options: ["true true", "false true", "false false"],
    why: "study lives on Student.prototype, not on student1, but the chain makes it reachable, so in finds it.",
  },
  shadow: {
    code: `function Student(name) { this.name = name; }
Student.prototype.name = "Unknown";
var a = new Student("Sara");
var b = new Student();
console.log(a.name, b.name);`,
    options: ["Sara Unknown", "Sara undefined", "Unknown Unknown"],
    why: "new Student() sets this.name = undefined as an own property, which shadows the prototype's name.",
  },
  notSame: {
    code: `${WORLD_CODE}
console.log(Object.getPrototypeOf(student1) === Student);
console.log(Object.getPrototypeOf(student1) === Student.prototype);`,
    options: ["true true", "false true", "false false"],
    why: "student1's [[Prototype]] is the object stored in Student.prototype, never the function Student itself.",
  },
  inherit: {
    code: `${FULL_CODE}
console.log(student1 instanceof Student, student1 instanceof Person);
console.log(student1.hasOwnProperty("introduce"));`,
    options: ["true true false", "true false false", "true true true"],
    why: "introduce is inherited from Person.prototype: reachable through the chain but not an own property.",
  },
  poly: {
    code: `${POLY_BASE}
delete Student.prototype.introduce;
person1.introduce();
student1.introduce();`,
    options: [
      "Hi, I'm Sara Hi, I'm Ahmed",
      "Hi, I'm Sara Ahmed, grade 3",
      "Hi, I'm Sara undefined",
    ],
    why: "With the override deleted, student1's search passes Student.prototype and finds Person's introduce.",
  },
} as const;

/* ───────── prototype links: static chain with rules ───────── */

function ChainMap() {
  const env = useMemo(
    () =>
      runEnv(
        WORLD_CODE,
        SIMPLE_WORLD.specs.map((s) => s.expr),
      ),
    [],
  );
  const d = capture(SIMPLE_WORLD.specs, env.vals, {}, 390);
  return (
    <div className="d2-row" style={{ gap: 28, alignItems: "flex-start" }}>
      <div style={{ width: 600, flex: "none" }}>
        <Steps
          items={[
            <>Look inside the object itself.</>,
            <>
              Not there? Follow its <code>[[Prototype]]</code>.
            </>,
            <>
              Keep following links, ending at <code>Object.prototype</code>.
            </>,
            <>
              Its link is <code>null</code>: the chain ends.
            </>,
            <>
              Still nothing? The result is <code>undefined</code>.
            </>,
          ]}
        />
      </div>
      <div className="d3p-wrap">
        <ProtoDiagram d={d} />
        <ProtoLegend />
      </div>
    </div>
  );
}

function GetProto() {
  const code = `${WORLD_CODE}
console.log(Object.getPrototypeOf(student1) === Student.prototype);
console.log(Object.getPrototypeOf(Student.prototype) === Object.prototype);
console.log(Object.getPrototypeOf(Object.prototype));
console.log(student1.__proto__ === Object.getPrototypeOf(student1));`;
  return (
    <div className="d2-row" style={{ gap: 28, alignItems: "flex-start" }}>
      <div style={{ width: 760, flex: "none" }}>
        <Live code={code} label="Run the checks" size="sm" />
      </div>
      <div className="d2-col d2-grow">
        <Card tone="soft">
          <b style={{ fontSize: 28 }}>Object.getPrototypeOf(obj)</b>
          <p className="d1-small">The standard way to read an object's [[Prototype]]. Prefer it.</p>
        </Card>
        <Card tone="ghost">
          <b style={{ fontSize: 28 }}>obj.__proto__</b>
          <p className="d1-small">
            A legacy accessor for the same link. You will meet it in old code.
          </p>
        </Card>
      </div>
    </div>
  );
}

/* ───────── inheritance: the goal and the two mechanisms ───────── */

function InheritGoal() {
  return (
    <div className="d2-row" style={{ gap: 28, alignItems: "stretch" }}>
      <Card tone="soft">
        <span className="d1-cap">The goal</span>
        <b style={{ fontSize: 30 }}>A Student is a Person with extras</b>
        <p className="d1-small">
          It should have a <code>name</code> (data) and <code>introduce()</code> (behavior) without
          rewriting them.
        </p>
      </Card>
      <Card tone="ghost">
        <span className="d1-cap" style={{ color: "var(--primary)" }}>
          Mechanism A · data
        </span>
        <b style={{ fontSize: 30 }}>Constructor inheritance</b>
        <code className="d1-small">Person.call(this, name)</code>
        <p className="d1-small">
          Runs Person on the new student so <b>own properties</b> appear on it.
        </p>
      </Card>
      <Card tone="ghost">
        <span className="d1-cap" style={{ color: "hsl(150 50% 32%)" }}>
          Mechanism B · behavior
        </span>
        <b style={{ fontSize: 30 }}>Prototype inheritance</b>
        <code className="d1-small">Object.create(Person.prototype)</code>
        <p className="d1-small">
          Links the chain so <b>methods</b> are found, not copied.
        </p>
      </Card>
    </div>
  );
}

function InheritCompare() {
  const r = runEnv(FULL_CODE, [
    'student1.hasOwnProperty("name")',
    'student1.hasOwnProperty("introduce")',
    "typeof student1.introduce",
    "Object.getPrototypeOf(Student.prototype) === Person.prototype",
  ]).vals;
  return (
    <div className="d2-row" style={{ gap: 28, alignItems: "stretch" }}>
      <Card tone="ghost">
        <b style={{ fontSize: 30, color: "var(--primary)" }}>Constructor inheritance</b>
        <code className="d1-small">Person.call(this, name)</code>
        <p className="d1-small">Copies work, not methods: Person runs again for each student.</p>
        <Terminal lines={[`hasOwnProperty("name") → ${String(r[0])}`]} />
        <p className="d1-small">Result: own properties on the instance.</p>
      </Card>
      <Card tone="soft">
        <b style={{ fontSize: 30, color: "hsl(150 50% 32%)" }}>Prototype inheritance</b>
        <code className="d1-small">Object.create(Person.prototype)</code>
        <p className="d1-small">Links objects: one shared method, found by lookup.</p>
        <Terminal
          lines={[
            `hasOwnProperty("introduce") → ${String(r[1])}`,
            `typeof student1.introduce → ${String(r[2])}`,
            `chain linked → ${String(r[3])}`,
          ]}
        />
        <p className="d1-small">Result: inherited methods through the chain.</p>
      </Card>
    </div>
  );
}

function CallExplained() {
  const t = useMemo(() => {
    const badge = (txt: string) => <span className="d3-status">{txt}</span>;
    return trace(
      [
        {
          code: "function Person(name) {\n    this.name = name;\n}",
          note: "Person is an ordinary function. this decides which object receives name.",
          nodes: [{ label: "Person", expr: "Person", x: 0, y: 40, kind: "fn", w: 200 }],
        },
        {
          pre: 1,
          code: "var student1 = {};",
          note: "What new does first: create an empty object. Think of it as the this of the constructor.",
          add: [{ label: "student1", expr: "student1", x: 480, y: 60, kind: "inst", w: 260 }],
          extra: badge("this → student1"),
        },
        {
          code: 'Person.call(student1, "Ahmed");',
          note: "call runs Person with this = student1. The line this.name = name therefore writes onto student1.",
          nodes: [
            { label: "Person", expr: "Person", x: 0, y: 40, kind: "fn", w: 200 },
            {
              label: "student1",
              expr: "student1",
              x: 480,
              y: 60,
              kind: "inst",
              w: 260,
              hl: ["name"],
            },
          ],
          extra: badge("this = student1 inside Person"),
        },
        {
          code: "student1.grade = 3;",
          note: "Student then adds its own property. Both name and grade are own properties of the same object.",
          nodes: [
            { label: "Person", expr: "Person", x: 0, y: 40, kind: "fn", w: 200 },
            {
              label: "student1",
              expr: "student1",
              x: 480,
              y: 60,
              kind: "inst",
              w: 260,
              hl: ["grade"],
            },
          ],
        },
      ],
      300,
    );
  }, []);
  return <TraceWalk t={t} />;
}

/* ───────── super call ───────── */

function SuperWalk() {
  const code = `${POLY_BASE.split("\n").slice(0, 9).join("\n")}
Student.prototype.introduce = function () {
    Person.prototype.introduce.call(this);
    console.log("I'm in grade " + this.grade);
};
var student1 = new Student("Ahmed", 3);
student1.introduce();`;
  const out = run3(code).out;
  const lines = code.split("\n").length;
  const me = { label: "Student's introduce", value: "this = student1" };
  const parent = { label: "Person's introduce", value: "this = student1" };
  const frames: Frame[] = [
    {
      line: lines,
      note: "We call introduce on student1.",
      view: (
        <CallView
          call={
            <>
              <b>student1</b>.introduce()
            </>
          }
          status="lookup finds Student.prototype.introduce"
          rows={[me]}
        />
      ),
    },
    {
      line: 11,
      note: "The child method starts. this is student1.",
      view: <CallView call={<>Student's introduce</>} status="running" rows={[me]} />,
    },
    {
      line: 11,
      note: "It asks the PARENT version to run on the same object: call(this) hands student1 over.",
      view: (
        <CallView
          call={
            <>
              Person.prototype.introduce.call(<b>this</b>)
            </>
          }
          status="parent runs for student1"
          rows={[me]}
          out={[out[0] as string]}
        />
      ),
    },
    {
      line: 12,
      note: "Back in the child: it adds its own extra line.",
      view: <CallView call={<>Student's introduce</>} status="continues" rows={[me]} out={out} />,
    },
  ];
  return <PWalk code={code} frames={frames} xs />;
}

/* ───────── encapsulation ───────── */

const BANK = `function Account(owner, balance) {
    this.owner = owner;
    this.balance = balance;
}
Account.prototype.deposit = function (n) {
    if (n > 0) { this.balance += n; }
};
Account.prototype.withdraw = function (n) {
    if (n > 0 && n <= this.balance) {
        this.balance -= n;
    }
};
var acct = new Account("Mona", 1000);`;

const BANK_ACTS = [
  "acct.deposit(200);",
  "acct.deposit(-50);",
  "acct.withdraw(300);",
  "acct.withdraw(5000);",
  "acct.balance = 999999;",
] as const;

export function bankBalance(stmts: readonly string[]): number {
  return runEnv(`${BANK}\n${stmts.join("\n")}`, ["acct.balance"]).vals[0] as number;
}

function BankLab() {
  const [log, setLog] = useState<string[]>([]);
  const bal = bankBalance(log);
  return (
    <div className="d2-row" style={{ gap: 28, alignItems: "flex-start" }}>
      <div className="d3-xs" style={{ width: 640, flex: "none" }}>
        <CodeView code={BANK} size="sm" />
      </div>
      <div className="d2-col d2-grow">
        <div className="d3-obj" style={{ width: 560, borderColor: "var(--primary)" }}>
          <span className="d1-cap" style={{ color: "var(--primary)" }}>
            acct · every property is public
          </span>
          <div className="d3-kv">
            <code className="is-key">owner:</code>
            <code>'Mona'</code>
          </div>
          <div className="d3-kv">
            <code className="is-key">balance:</code>
            <code key={bal} style={{ fontSize: 40 }}>
              {bal}
            </code>
          </div>
        </div>
        <div className="d2-row" style={{ flexWrap: "wrap" }}>
          {BANK_ACTS.map((a) => (
            <Btn key={a} primary={a.includes("=")} onClick={() => setLog([...log, a])}>
              {a.replace(";", "")}
            </Btn>
          ))}
          <Btn onClick={() => setLog([])}>Reset</Btn>
        </div>
        <Terminal
          lines={log
            .map((a, i) => `${a}  →  balance ${bankBalance(log.slice(0, i + 1))}`)
            .slice(-5)}
          empty="press a statement"
        />
        <p className="d1-hint">
          Methods check the rules, but nothing stops code from writing balance directly.
        </p>
      </div>
    </div>
  );
}

const PRIVATE_CODE = `function Account(owner, balance) {
    this.owner = owner;
    this.deposit = function (n) {
        if (n > 0) { balance += n; }
    };
    this.getBalance = function () {
        return balance;
    };
}
var acct = new Account("Mona", 1000);
acct.deposit(200);
console.log(acct.balance);
console.log(acct.getBalance());`;

/* ───────── abstraction: the ATM ───────── */

const ATM = `function Account(balance) {
    this.balance = balance;
}
Account.prototype.checkFunds = function (n) {
    return n > 0 && n <= this.balance;
};
Account.prototype.withdraw = function (n) {
    if (!this.checkFunds(n)) { return "Declined"; }
    this.balance -= n;
    return "Take your cash: " + n;
};
var account1 = new Account(1000);
console.log(account1.withdraw(300));
console.log(account1.withdraw(5000));`;

function Atm({
  press,
  hidden,
  screen,
  out = [],
}: {
  press: string;
  hidden: string[];
  screen: string;
  out?: string[];
}) {
  return (
    <div className="d2-col" style={{ gap: 14 }}>
      <div className="d2-row" style={{ gap: 22, alignItems: "stretch" }}>
        <div className="d3-obj" style={{ borderColor: "var(--primary)", width: 380 }}>
          <span className="d1-cap" style={{ color: "var(--primary)" }}>
            What the user sees
          </span>
          <Btn primary>{press}</Btn>
          <code key={screen} style={{ fontSize: 26, animation: "d1-pop 0.4s both" }}>
            {screen || "…"}
          </code>
        </div>
        <div
          className="d3-obj"
          style={{ width: 420, borderStyle: "dashed", opacity: hidden.length ? 1 : 0.45 }}
        >
          <span className="d1-cap">Hidden inside</span>
          {hidden.length === 0 && <code>🔒 not visible to the user</code>}
          {hidden.map((h) => (
            <code key={h} style={{ fontSize: 22, animation: "d1-fade 0.5s both" }}>
              {h}
            </code>
          ))}
        </div>
      </div>
      <Terminal lines={out} empty="no output yet" />
    </div>
  );
}

function AtmWalk() {
  const r1 = runEnv(`${ATM.split("\n").slice(0, 12).join("\n")}\nvar o = account1.withdraw(300);`, [
    "o",
    "account1.balance",
  ]).vals;
  const r2 = runEnv(
    `${ATM.split("\n").slice(0, 12).join("\n")}\naccount1.withdraw(300);\nvar o = account1.withdraw(5000);`,
    ["o", "account1.balance"],
  ).vals;
  const frames: Frame[] = [
    {
      line: 12,
      note: "An account exists. The user will only ever touch one public method: withdraw.",
      view: <Atm press="account1.withdraw(…)" hidden={[]} screen="" />,
    },
    {
      line: 13,
      note: "The user asks for 300. That is all they do.",
      view: <Atm press="account1.withdraw(300)" hidden={[]} screen="" />,
    },
    {
      line: 8,
      note: "Inside, withdraw asks checkFunds. The user never calls it and never sees it.",
      view: <Atm press="account1.withdraw(300)" hidden={["checkFunds(300) → true"]} screen="" />,
    },
    {
      line: 9,
      note: "The balance is updated by hidden code.",
      view: (
        <Atm
          press="account1.withdraw(300)"
          hidden={["checkFunds(300) → true", `balance: 1000 → ${String(r1[1])}`]}
          screen=""
        />
      ),
    },
    {
      line: 10,
      note: "Only the result comes back to the user.",
      view: (
        <Atm
          press="account1.withdraw(300)"
          hidden={["checkFunds(300) → true", `balance: 1000 → ${String(r1[1])}`]}
          screen={String(r1[0])}
          out={[String(r1[0])]}
        />
      ),
    },
    {
      line: 14,
      note: "Same simple button, a different hidden path: the funds check fails, nothing is changed.",
      view: (
        <Atm
          press="account1.withdraw(5000)"
          hidden={["checkFunds(5000) → false", `balance stays ${String(r2[1])}`]}
          screen={String(r2[0])}
          out={[String(r1[0]), String(r2[0])]}
        />
      ),
    },
  ];
  return <PWalk code={ATM} frames={frames} xs />;
}

function EncVsAbs() {
  const pill = (t: string, c: string) => (
    <span className="d3-status" style={{ background: c, fontSize: 22 }}>
      {t}
    </span>
  );
  const box = (
    title: string,
    color: string,
    q: string,
    a: ReactNode,
    ex: string,
    vis: ReactNode,
  ) => (
    <div className="d3-obj" style={{ borderColor: color, flex: 1, width: "auto" }}>
      <b style={{ fontSize: 34, color }}>{title}</b>
      <span className="d1-cap">The question it answers</span>
      <p style={{ fontSize: 26, margin: 0 }}>{q}</p>
      <div className="d1-small">{a}</div>
      <code style={{ fontSize: 22 }}>{ex}</code>
      {vis}
    </div>
  );
  return (
    <div className="d2-row" style={{ gap: 28, alignItems: "stretch" }}>
      {box(
        "Encapsulation",
        "hsl(215 70% 42%)",
        "How is the data bundled and guarded?",
        <>
          Data and the methods that work on it live together, and access goes through those methods.
        </>,
        "Account: balance + deposit + withdraw",
        <div className="d3-obj" style={{ borderColor: "hsl(215 70% 42%)", minWidth: 0 }}>
          <span className="d1-cap">one capsule</span>
          <div className="d2-row" style={{ flexWrap: "wrap", gap: 8 }}>
            {pill("balance", "hsl(215 70% 42%)")}
            {pill("deposit()", "var(--primary)")}
            {pill("withdraw()", "var(--primary)")}
          </div>
        </div>,
      )}
      {box(
        "Abstraction",
        "var(--primary)",
        "What does the user need to know?",
        <>A simple public surface; the steps behind it stay hidden.</>,
        "account1.withdraw(300)",
        <div className="d2-row" style={{ gap: 10, alignItems: "center", flexWrap: "wrap" }}>
          {pill("user", "var(--ink)")}
          <b>→</b>
          {pill("withdraw(300)", "var(--primary)")}
          <b>→</b>
          <span className="d3-status" style={{ background: "#777", fontSize: 22 }}>
            🔒 hidden steps
          </span>
        </div>,
      )}
    </div>
  );
}

/* ───────── slides ───────── */

const S = (id: string, title: string, node: ReactNode, heading: string): SlideDefinition =>
  slide(`day-3-${id}`, title, (p) => (
    <Lesson {...p} kicker={K} title={heading}>
      {node}
    </Lesson>
  ));

const T = {
  blue: blueprintTrace,
  cm: ctorMethodsTrace,
  pi: protoIntroTrace,
};

export const oopSlides: SlideDefinition[] = [
  slide("day-3-oop-part", "OOP", (p) => (
    <PartOpener
      {...p}
      part="07"
      title="Object-oriented programming"
      blurb="Organize code around objects, and see how JavaScript links them with prototypes."
      topics={[
        "Prototype",
        "Prototype chain",
        "Inheritance",
        "Polymorphism",
        "Encapsulation",
        "Abstraction",
      ]}
    />
  )),
  S("oop-intro", "What is OOP", <IntroCard />, "OOP: code organized around objects"),
  S(
    "oop-blueprint",
    "One blueprint, many objects",
    <TraceWalk t={T.blue()} />,
    "A constructor builds objects: watch new",
  ),
  S(
    "oop-ctor-methods",
    "Methods inside the constructor",
    <TraceWalk t={T.cm()} />,
    "The cost of methods inside the constructor",
  ),
  S(
    "oop-prototype-intro",
    "Prototype",
    <TraceWalk t={T.pi()} />,
    "Student.prototype: one shared method",
  ),
  S(
    "oop-method-count",
    "Counting function objects",
    <MethodCount />,
    "Constructor methods vs prototype methods",
  ),
  S(
    "oop-own-vs-proto",
    "Own vs prototype properties",
    <Inspector />,
    "Own properties vs prototype properties",
  ),
  S("oop-chain", "The prototype chain", <ChainMap />, "The prototype chain"),
  S(
    "oop-lookup",
    "Property lookup",
    <LookupLab world={SIMPLE_WORLD} options={LOOK_SIMPLE} xs />,
    "Watch JavaScript search for a property",
  ),
  S(
    "oop-shadow",
    "Property shadowing",
    <TraceWalk t={shadowTrace()} />,
    "Shadowing: the closest property wins",
  ),
  S(
    "oop-check-chain",
    "Check: the chain",
    <PredictCode {...PREDICT_OOP.chain} options={[...PREDICT_OOP.chain.options]} />,
    "Knowledge check: own or reachable?",
  ),
  S(
    "oop-check-shadow",
    "Check: shadowing",
    <PredictCode {...PREDICT_OOP.shadow} options={[...PREDICT_OOP.shadow.options]} />,
    "Knowledge check: who wins?",
  ),
  S(
    "oop-two-things",
    "Two different ideas",
    <TraceWalk t={twoThingsTrace()} />,
    "Student.prototype and [[Prototype]] are not the same",
  ),
  S("oop-get-proto", "Reading the link", <GetProto />, "Reading the prototype link"),
  S(
    "oop-check-links",
    "Check: prototype links",
    <PredictCode {...PREDICT_OOP.notSame} options={[...PREDICT_OOP.notSame.options]} />,
    "Knowledge check: Student or Student.prototype?",
  ),
  S("oop-inherit-goal", "Inheritance", <InheritGoal />, "Inheritance needs two mechanisms"),
  S(
    "oop-ctor-inherit",
    "Constructor inheritance",
    <ModeWalk<CallMode>
      initial="call"
      modes={[
        { id: "call", label: "with Person.call(this, name)" },
        { id: "forgot", label: "forgetting it" },
      ]}
      make={ctorInheritTrace}
    />,
    "A. Constructor inheritance",
  ),
  S(
    "oop-call-explained",
    "Person.call(this, name)",
    <CallExplained />,
    "Person.call(this, name), step by step",
  ),
  S(
    "oop-proto-inherit",
    "Object.create",
    <TraceWalk t={protoInheritTrace()} />,
    "B. Prototype inheritance: Object.create",
  ),
  S(
    "oop-bad-assign",
    "Why not assign the prototype",
    <ModeWalk<AssignMode>
      initial="same"
      modes={[
        { id: "create", label: "Object.create(Person.prototype)" },
        { id: "same", label: "= Person.prototype" },
      ]}
      make={assignTrace}
    />,
    "Never share the parent's prototype object",
  ),
  S(
    "oop-ctor-restore",
    "Restore constructor",
    <ModeWalk<CtorMode>
      initial="missing"
      modes={[
        { id: "restored", label: "constructor restored" },
        { id: "missing", label: "not restored" },
      ]}
      make={ctorRestoreTrace}
    />,
    "C. Restore the constructor property",
  ),
  S(
    "oop-full",
    "Complete inheritance",
    <TraceWalk t={fullTrace()} xs />,
    "D. The complete inheritance example",
  ),
  S(
    "oop-full-lookup",
    "Lookups in the finished structure",
    <LookupLab world={FULL_WORLD} options={LOOK_FULL} xs />,
    "Where does student1 find things?",
  ),
  S(
    "oop-inherit-compare",
    "Two kinds of inheritance",
    <InheritCompare />,
    "Constructor inheritance vs prototype inheritance",
  ),
  S(
    "oop-check-inherit",
    "Check: inheritance",
    <PredictCode {...PREDICT_OOP.inherit} options={[...PREDICT_OOP.inherit.options]} />,
    "Knowledge check: inheritance",
  ),
  S("oop-override", "Method overriding", <PolyLab />, "Polymorphism: the closest method wins"),
  S(
    "oop-super",
    "Calling the parent method",
    <SuperWalk />,
    "Overriding and still calling the parent",
  ),
  S(
    "oop-check-poly",
    "Check: polymorphism",
    <PredictCode {...PREDICT_OOP.poly} options={[...PREDICT_OOP.poly.options]} />,
    "Knowledge check: remove the override",
  ),
  S("oop-encapsulation", "Encapsulation", <BankLab />, "Encapsulation: data and behavior together"),
  S(
    "oop-private",
    "Private data in ES5",
    <div className="d2-row" style={{ gap: 28, alignItems: "flex-start" }}>
      <div style={{ width: 760, flex: "none" }}>
        <Live code={PRIVATE_CODE} label="balance is hidden" size="sm" />
      </div>
      <div className="d2-col d2-grow">
        <Callout kind="tip">
          ES5 has no private keyword. Properties assigned with <code>this</code> are public.
        </Callout>
        <Callout kind="check">
          A closure (a later lecture) can hide a variable. The price: every instance gets its own
          copies of the methods.
        </Callout>
      </div>
    </div>,
    "Hiding data: a first look",
  ),
  S(
    "oop-abstraction",
    "Abstraction",
    <AtmWalk />,
    "Abstraction: a simple surface over hidden steps",
  ),
  S("oop-enc-vs-abs", "Encapsulation vs abstraction", <EncVsAbs />, "Encapsulation vs abstraction"),
];
