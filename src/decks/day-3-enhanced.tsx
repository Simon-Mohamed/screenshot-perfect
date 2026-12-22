import { useMemo, useState } from "react";
import { Callout, Code, Lesson } from "../presentation/lesson-kit";
import { slide } from "../presentation/lesson-helpers";
import type { SlideDefinition } from "../presentation/types";
import { CopyLab } from "../presentation/labs";
import { Btn, Choice, CodeEditor, CodeView, Quiz, Seg, Terminal, type QuizItem } from "./day-1-ui";
import { runEdited, type RunResult } from "./day-2-run";
import { Slider, Card } from "./day-2-ui";
import { MethodWalk, WatchTry } from "./day-2-walk";
import { DEMOS, type DemoId, type Demo as DemoData } from "./day-3-data";
import { run3, show } from "./day-3-run";
import {
  cabScenario,
  copyScenario,
  teamScenario,
  thisScenario,
  type CabMode,
  type CopyMode,
  type TeamMode,
  type ThisMode,
} from "./day-3-walks";
import "./day-3.css";

const K1 = "Part 01 · Objects";
const K2 = "Part 02 · freeze and seal";
const K3 = "Part 03 · this and constructors";
const K4 = "Part 04 · call, apply, bind";
const K5 = "Part 05 · Math";
const K6 = "Part 06 · Date";
const K7 = "Part 07 · DOM";

/* ───────── predict: the right answer is whatever the code really prints ───────── */

export function Predict({ id, options, why }: { id: DemoId; options: string[]; why: string }) {
  const [pick, setPick] = useState<string | null>(null);
  const demo: DemoData = DEMOS[id];
  const real = useMemo(() => run3(demo.code, demo.html).out.join(" "), [demo]);
  return (
    <div className="d2-row" style={{ gap: 32, alignItems: "stretch" }}>
      <div className="d2-grow">
        <CodeView code={demo.code} size="md" />
      </div>
      <div className="d2-col" style={{ width: 640 }}>
        <Callout kind="predict">Choose what it prints, then run it for real.</Callout>
        <div className="d2-col">
          {options.map((o) => (
            <Choice
              key={o}
              on={pick === o}
              disabled={pick !== null}
              {...(pick !== null
                ? {
                    tone:
                      o === real ? ("good" as const) : pick === o ? ("bad" as const) : undefined,
                  }
                : {})}
              onClick={() => setPick(o)}
            >
              <code>{o}</code>
            </Choice>
          ))}
        </div>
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

interface PredictSpec {
  id: DemoId;
  options: string[];
  why: string;
}
export const PREDICTS = {
  ref: {
    id: "obj-ref",
    options: ["{ owner: 'Mona', total: 40 }", "{ owner: 'Mona', total: 0 }"],
    why: "backup = cart copies the arrow, not the object. Both names reach the same object.",
  },
  seal: {
    id: "predict-seal",
    options: [
      "{ user: 'mona', plan: 'free', posts: 12 }",
      "{ user: 'mona', plan: 'pro', posts: 12 }",
      "{ user: 'mona', plan: 'pro', email: 'mona@mail.com' }",
    ],
    why: "A sealed object keeps its keys: editing plan works, adding email and deleting posts are blocked.",
  },
  bind: {
    id: "predict-bind",
    options: ["Hi, Sara", "Hey, Sara", "Hi, Sara Hey, Sara"],
    why: "call runs the function at once. bind only returns a new function, and nobody calls it.",
  },
  date: {
    id: "predict-date",
    options: ["0", "1", "2"],
    why: "Months are zero-based: 0 is January, so 1 means February.",
  },
  firstchild: {
    id: "predict-firstchild",
    options: ["LI", "#text", "UL"],
    why: "The line break after <ul> is a text node, and it comes before the first <li>.",
  },
} satisfies Record<string, PredictSpec>;

/* ───────── freeze, seal and the depth they reach ───────── */

type Lock = "open" | "seal" | "freeze" | "deep";
const LOCKS: { id: Lock; label: string }[] = [
  { id: "open", label: "no lock" },
  { id: "seal", label: "Object.seal" },
  { id: "freeze", label: "Object.freeze" },
  { id: "deep", label: "freeze + inner freeze" },
];
const ATTEMPTS = [
  { id: "edit", code: 'user.name = "Zed";', label: "edit name" },
  { id: "add", code: "user.age = 30;", label: "add age" },
  { id: "del", code: "delete user.name;", label: "delete name" },
  { id: "inner", code: 'user.prefs.theme = "dark";', label: "edit prefs.theme" },
] as const;

function makeUser(lock: Lock) {
  const user = { name: "Ana", prefs: { theme: "light" } };
  if (lock === "seal") Object.seal(user);
  if (lock === "freeze" || lock === "deep") Object.freeze(user);
  if (lock === "deep") Object.freeze(user.prefs);
  return user;
}

/** Really tries the change (sloppy mode: blocked changes fail silently) and reports if it stuck. */
export function tryChange(lock: Lock, code: string): { stuck: boolean; user: object } {
  const user = makeUser(lock);
  const before = JSON.stringify(user);
  new Function("user", code)(user);
  return { stuck: JSON.stringify(user) !== before, user };
}

function FreezeLayers() {
  const [lock, setLock] = useState<Lock>("freeze");
  const [log, setLog] = useState<{ label: string; stuck: boolean }[]>([]);
  const [user, setUser] = useState(() => makeUser("freeze"));
  const pickLock = (l: Lock) => (setLock(l), setUser(makeUser(l)), setLog([]));
  const attempt = (a: (typeof ATTEMPTS)[number]) => {
    const before = JSON.stringify(user);
    new Function("user", a.code)(user);
    setLog((l) => [...l, { label: a.code, stuck: JSON.stringify(user) !== before }].slice(-4));
    setTick((t) => t + 1);
  };
  const [, setTick] = useState(0);
  return (
    <div className="d2-row" style={{ gap: 36, alignItems: "flex-start" }}>
      <div className="d2-col" style={{ width: 760 }}>
        <Seg label="lock" value={lock} onChange={pickLock} options={LOCKS} />
        <CodeView
          size="sm"
          code={`var user = {\n    name: "Ana",\n    prefs: { theme: "light" }\n};\n${
            lock === "open"
              ? "// nothing locked"
              : lock === "seal"
                ? "Object.seal(user);"
                : lock === "freeze"
                  ? "Object.freeze(user);"
                  : "Object.freeze(user);\nObject.freeze(user.prefs);"
          }`}
        />
        <div className="d2-row" style={{ flexWrap: "wrap" }}>
          {ATTEMPTS.map((a) => (
            <Btn key={a.id} onClick={() => attempt(a)}>
              {a.label}
            </Btn>
          ))}
          <Btn onClick={() => pickLock(lock)}>Reset</Btn>
        </div>
        <Terminal
          title="try a change, then see the object"
          lines={[
            ...log.map((l) => `${l.label}  →  ${l.stuck ? "worked" : "blocked (silently)"}`),
            `user = ${show(user)}`,
          ]}
        />
      </div>
      <div className="d2-col d2-grow">
        <span className="d1-cap">what each lock allows (really tried)</span>
        <div className="d3-grid" style={{ gridTemplateColumns: "1.4fr repeat(4, 1fr)" }}>
          <div className="is-head" />
          {ATTEMPTS.map((a) => (
            <div key={a.id} className="is-head">
              {a.label}
            </div>
          ))}
          {LOCKS.map((l) => (
            <div key={l.id} style={{ display: "contents" }}>
              <div className="is-head" style={{ textAlign: "right" }}>
                {l.label}
              </div>
              {ATTEMPTS.map((a) => {
                const ok = tryChange(l.id, a.code).stuck;
                return (
                  <div key={a.id} className={ok ? "is-ok" : "is-no"}>
                    {ok ? "✓" : "✗"}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
        <Callout kind="tip">
          The last column of the freeze row is ✓: a frozen object guards only its own level.
        </Callout>
      </div>
    </div>
  );
}

/* ───────── random whole numbers ───────── */

export const randomInt = (min: number, max: number, rnd: () => number = Math.random) =>
  Math.floor(rnd() * (max - min + 1)) + min;

function RandomHist() {
  const [min, setMin] = useState(1);
  const [max, setMax] = useState(6);
  const [round, setRound] = useState(0);
  const counts = useMemo(() => {
    void round;
    const c = new Map<number, number>();
    for (let v = min; v <= max; v++) c.set(v, 0);
    for (let i = 0; i < 600; i++) {
      const v = randomInt(min, max);
      c.set(v, (c.get(v) ?? 0) + 1);
    }
    return [...c.entries()];
  }, [min, max, round]);
  const top = Math.max(...counts.map(([, n]) => n));
  return (
    <div className="d2-row" style={{ gap: 36, alignItems: "flex-start" }}>
      <div className="d2-col" style={{ width: 700 }}>
        <Slider
          label="min"
          value={min}
          min={0}
          max={10}
          onChange={(n) => (setMin(n), n > max && setMax(n))}
        />
        <Slider
          label="max"
          value={max}
          min={1}
          max={14}
          onChange={(n) => (setMax(n), n < min && setMin(n))}
        />
        <Code
          size="sm"
          code={`Math.floor(Math.random() * (${max} - ${min} + 1)) + ${min}`}
          out={[`${max - min + 1} possible values: ${min} … ${max}`]}
          outLabel="Why"
        />
        <Btn primary onClick={() => setRound((r) => r + 1)}>
          Roll 600 times again
        </Btn>
      </div>
      <div className="d2-col d2-grow">
        <span className="d1-cap">how often each value came up (600 real rolls)</span>
        <div className="d3-hist">
          {counts.map(([v, n]) => (
            <div key={v} className="d3-bar" style={{ height: `${(n / top) * 85}%` }}>
              <span>{n}</span>
            </div>
          ))}
        </div>
        <div className="d3-ticks">
          {counts.map(([v]) => (
            <span key={v}>{v}</span>
          ))}
        </div>
        <p className="d1-hint">
          Every value is possible, none is ever outside {min}…{max}.
        </p>
      </div>
    </div>
  );
}

/* ───────── setDate overflow ───────── */

const STARTS = [
  { id: "jan", label: "31 Jan 2027", y: 2027, m: 0, d: 31 },
  { id: "feb", label: "25 Feb 2028", y: 2028, m: 1, d: 25 },
  { id: "dec", label: "20 Dec 2027", y: 2027, m: 11, d: 20 },
] as const;

export function dateCode(s: (typeof STARTS)[number], n: number) {
  return `var d = new Date(${s.y}, ${s.m}, ${s.d});
d.setDate(d.getDate() + ${n});
console.log(d.toDateString());`;
}

function DateRoll() {
  const [sid, setSid] = useState<(typeof STARTS)[number]["id"]>("jan");
  const [n, setN] = useState(30);
  const s = STARTS.find((x) => x.id === sid) ?? (STARTS[0] as (typeof STARTS)[number]);
  const code = dateCode(s, n);
  const r = run3(code);
  return (
    <div className="d2-row" style={{ gap: 36, alignItems: "flex-start" }}>
      <div className="d2-col" style={{ width: 780 }}>
        <Seg label="start date" value={sid} onChange={setSid} options={STARTS} />
        <Slider label="days to add" value={n} min={0} max={400} onChange={setN} />
        <CodeView code={code} size="sm" />
        <Terminal lines={r.out} />
      </div>
      <div className="d2-col d2-grow">
        <Callout kind="tip">
          <code>setDate</code> never throws for a big number. It carries the overflow into the next
          month, and a December overflow into the next year.
        </Callout>
        <Callout kind="check">
          Drag the slider across a month end and watch the month name change by itself.
        </Callout>
      </div>
    </div>
  );
}

/* ───────── playground and quiz ───────── */

const PRESETS: [string, string][] = [
  [
    "Object + this",
    'var pet = {\n    name: "Milo",\n    speak() {\n        console.log(this.name + " says meow");\n    }\n};\npet.speak();',
  ],
  [
    "Freeze it",
    'var cfg = Object.freeze({ mode: "dark", sizes: [1, 2] });\ncfg.mode = "light";\ncfg.sizes.push(3);\nconsole.log(cfg);',
  ],
  [
    "Date maths",
    "var due = new Date(2027, 0, 31);\ndue.setDate(due.getDate() + 30);\nconsole.log(due.getMonth() + 1, due.getDate());",
  ],
  [
    "Prototype",
    'function Student(name) {\n    this.name = name;\n}\nStudent.prototype.study = function () {\n    console.log(this.name + " studies");\n};\nvar a = new Student("Ali");\nvar b = new Student("Mona");\na.study();\nconsole.log(a.study === b.study, a.hasOwnProperty("study"));',
  ],
  [
    "Dice",
    "function roll(min, max) {\n    return Math.floor(Math.random() * (max - min + 1)) + min;\n}\nconsole.log(roll(1, 6), roll(1, 6), roll(10, 20));",
  ],
];

function Playground() {
  const [code, setCode] = useState((PRESETS[0] as [string, string])[1]);
  const [res, setRes] = useState<RunResult | null>(null);
  const [busy, setBusy] = useState(false);
  return (
    <div className="d2-row" style={{ gap: 28, alignItems: "stretch" }}>
      <div className="d2-col d2-grow">
        <div className="d2-row">
          {PRESETS.map(([n, c]) => (
            <Choice key={n} on={c === code} onClick={() => (setCode(c), setRes(null))}>
              {n}
            </Choice>
          ))}
        </div>
        <CodeEditor value={code} onChange={setCode} size="sm" />
        <div className="d2-row">
          <Btn
            primary
            disabled={busy}
            onClick={async () => (setBusy(true), setRes(await runEdited(code)), setBusy(false))}
          >
            {busy ? "Running…" : "Run"}
          </Btn>
        </div>
      </div>
      <div className="d2-col" style={{ width: 600 }}>
        <Terminal lines={res?.out.slice(0, 12) ?? []} error={res?.error} empty="press Run" />
        <p className="d1-hint">
          Edit anything and run it. Runaway loops are stopped after 2 seconds.
        </p>
      </div>
    </div>
  );
}

export const QUIZ3: readonly QuizItem[] = [
  {
    code: "var a = { n: 1 };\nvar b = a;\nb.n = 2;\nconsole.log(a.n);",
    options: ["1", "2", "undefined"],
    correct: "2",
    why: "b = a copies the arrow, so there is one object with two names.",
  },
  {
    code: "var o = Object.freeze({ x: 1, inner: { y: 1 } });\no.x = 9;\no.inner.y = 9;\nconsole.log(o.x, o.inner.y);",
    options: ["1 1", "1 9", "9 9"],
    correct: "1 9",
    why: "freeze guards one level: x is locked, but inner is a separate object.",
  },
  {
    code: "var o = Object.seal({ a: 1 });\ndelete o.a;\no.a = 5;\no.b = 2;\nconsole.log(o);",
    options: ["{ a: 5 }", "{ a: 5, b: 2 }", "{ b: 2 }"],
    correct: "{ a: 5 }",
    why: "Sealed: keys cannot be deleted or added, but values can be edited.",
  },
  {
    code: 'var p = { brand: "Kia", hi: function () { return this.brand; } };\nvar f = p.hi;\nconsole.log(f());',
    options: ["Kia", "undefined", "hi"],
    correct: "undefined",
    why: "f() has nothing before the dot, so this is not p.",
  },
  {
    code: "function f() { return this.v; }\nvar g = f.bind({ v: 7 });\nconsole.log(typeof g, g());",
    options: ["undefined 7", "function 7", "number 7"],
    correct: "function 7",
    why: "bind returns a function; calling it uses the stored this.",
  },
  {
    code: 'function Car(b) { this.b = b; }\nvar c = Car("Kia");\nconsole.log(typeof c);',
    options: ["object", "function", "undefined"],
    correct: "undefined",
    why: "Without new nothing is returned, so c is undefined.",
  },
  {
    code: "console.log(Math.floor(-4.2), Math.trunc(-4.2));",
    options: ["-4 -4", "-5 -4", "-5 -5"],
    correct: "-5 -4",
    why: "floor rounds down (toward minus infinity); trunc just cuts the decimals.",
  },
  {
    code: "function P() {}\nP.prototype.hi = function () {};\nvar a = new P();\nvar b = new P();\nconsole.log(a.hi === b.hi);",
    options: ["true", "false", "undefined"],
    correct: "true",
    why: "hi is stored once on P.prototype; both instances reach the same function.",
  },
  {
    code: "function P() { this.x = 1; }\nP.prototype.x = 2;\nvar a = new P();\ndelete a.x;\nconsole.log(a.x);",
    options: ["1", "2", "undefined"],
    correct: "2",
    why: "Deleting the own x uncovers the prototype's x that it was shadowing.",
  },
  {
    code: "var d = new Date(2027, 0, 31);\nd.setMonth(1);\nconsole.log(d.getMonth(), d.getDate());",
    options: ["1 28", "1 31", "2 3"],
    correct: "2 3",
    why: "31 February does not exist: 28 days in Feb 2027, so it overflows to 3 March.",
  },
];

const over = (
  id: string,
  title: string,
  node: (p: Parameters<Parameters<typeof slide>[2]>[0]) => React.ReactElement,
) => slide(id, title, node);

export const enhanced: SlideDefinition[] = [
  over("day-3-predict-ref", "Predict the output", (p) => (
    <Lesson {...p} kicker={K1} title="What will this print?">
      <Predict {...PREDICTS.ref} />
    </Lesson>
  )),
  over("day-3-copy-lab", "Reference or copy", (p) => (
    <Lesson {...p} kicker={K1} title="Answer: B. There is only one object">
      <WatchTry
        watch={
          <MethodWalk<CopyMode>
            initial="alias"
            methods={[
              { id: "alias", label: "backup = cart" },
              { id: "spread", label: "{ ...cart }" },
              { id: "clone", label: "structuredClone" },
            ]}
            make={copyScenario}
          />
        }
        tryIt={<CopyLab />}
        tryLabel="Hands-on lab"
      />
    </Lesson>
  )),
  over("day-3-factory-shared", "Shared references", (p) => (
    <Lesson {...p} kicker={K1} title="Careful with objects passed in">
      <MethodWalk<TeamMode>
        initial="shared"
        methods={[
          { id: "shared", label: "pass team" },
          { id: "cloned", label: "pass structuredClone(team)" },
        ]}
        make={teamScenario}
      />
    </Lesson>
  )),
  over("day-3-freeze-shallow", "freeze is shallow", (p) => (
    <Lesson {...p} kicker={K2} title="freeze protects only one level">
      <FreezeLayers />
    </Lesson>
  )),
  over("day-3-predict-seal", "Predict the output", (p) => (
    <Lesson {...p} kicker={K2} title="What will this print?">
      <Predict {...PREDICTS.seal} />
    </Lesson>
  )),
  over("day-3-this-lost", "Losing this", (p) => (
    <Lesson {...p} kicker={K3} title="A detached method loses its this">
      <MethodWalk<ThisMode>
        initial="detached"
        methods={[
          { id: "dot", label: "car.describe()" },
          { id: "detached", label: "go = car.describe; go()" },
          { id: "bound", label: "go = car.describe.bind(car)" },
        ]}
        make={thisScenario}
      />
    </Lesson>
  )),
  over("day-3-bind", "bind", (p) => (
    <Lesson {...p} kicker={K4} title="call, apply, bind: who runs when?">
      <MethodWalk<CabMode>
        initial="bind"
        methods={[
          { id: "call", label: "call" },
          { id: "apply", label: "apply" },
          { id: "bind", label: "bind" },
        ]}
        make={cabScenario}
      />
    </Lesson>
  )),
  over("day-3-predict-bind", "Predict the output", (p) => (
    <Lesson {...p} kicker={K4} title="What will this print?">
      <Predict {...PREDICTS.bind} />
    </Lesson>
  )),
  over("day-3-random-formula", "Random numbers", (p) => (
    <Lesson {...p} kicker={K5} title="Random whole numbers: pick your range">
      <RandomHist />
    </Lesson>
  )),
  over("day-3-date-set", "setDate", (p) => (
    <Lesson {...p} kicker={K6} title="Changing a date with setDate">
      <DateRoll />
    </Lesson>
  )),
  over("day-3-predict-date", "Predict the output", (p) => (
    <Lesson {...p} kicker={K6} title="What will this print?">
      <Predict {...PREDICTS.date} />
    </Lesson>
  )),
  over("day-3-predict-firstchild", "Predict the output", (p) => (
    <Lesson {...p} kicker={K7} title="What will this print?">
      <Predict {...PREDICTS.firstchild} />
    </Lesson>
  )),
  over("day-3-playground", "Playground", (p) => (
    <Lesson {...p} kicker="Day 03 · Practice" title="Your turn: the playground">
      <Playground />
    </Lesson>
  )),
  over("day-3-quiz", "Quiz", (p) => (
    <Lesson {...p} kicker="Day 03 · Practice" title="Predict the output">
      <Quiz items={QUIZ3} />
    </Lesson>
  )),
];

void K5;
