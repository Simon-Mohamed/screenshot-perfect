import { useEffect, useMemo, useState } from "react";
import { Callout, Lesson } from "../presentation/lesson-kit";
import { slide } from "../presentation/lesson-helpers";
import type { SlideDefinition } from "../presentation/types";
import { DEMOS } from "./day-1-demos";
import { loopCode, loopEvents, runProgram, type LoopKind, type TraceResult } from "./day-1-engine";
import { LiveCode } from "./day-1-labs";
import { runEdited } from "./day-1-runner";
import {
  Btn,
  Choice,
  CodeEditor,
  CodeView,
  Quiz,
  Seg,
  StepBar,
  Terminal,
  TraceView,
  type QuizItem,
} from "./day-1-ui";

const K = {
  p8: "Part 08 · Control statements & looping",
  p9: "Part 09 · Communication with user",
};

/* ───────── if / else ───────── */

const IF_CODE = (age: number) =>
  `var age = ${age};\nif (age < 12) {\n    console.log("Child ticket");\n} else if (age < 60) {\n    console.log("Adult ticket");\n} else {\n    console.log("Senior ticket");\n}`;

function IfElse() {
  const [age, setAge] = useState(25);
  const code = IF_CODE(age);
  const r = useMemo(() => runProgram(code), [code]);
  const branch = age < 12 ? 0 : age < 60 ? 1 : 2;
  const steps = [
    ["age < 12", age < 12, "Child ticket"],
    ["age < 60", age < 60, "Adult ticket"],
    ["else", true, "Senior ticket"],
  ] as const;
  return (
    <div className="d1-row" style={{ gap: 36 }}>
      <div className="d1-col" style={{ width: 640 }}>
        <div className="d1-row" style={{ alignItems: "center", gap: 18 }}>
          <span className="d1-cap">age</span>
          <input
            className="d1-range"
            type="range"
            min={1}
            max={90}
            value={age}
            aria-label="age"
            onChange={(e) => setAge(Number(e.target.value))}
          />
          <b className="d1-mono" style={{ fontSize: 40 }}>
            {age}
          </b>
        </div>
        <CodeView code={code} size="sm" hot={[3, 5, 7].filter((_, i) => i === branch)} />
      </div>
      <div className="d1-col d1-grow">
        {steps.map(([c, t, label], i) => {
          const reached = i <= branch;
          const taken = i === branch;
          return (
            <div
              key={c}
              className={`d1-card ${taken ? "is-red" : reached ? "" : "is-ghost"}`}
              style={{ opacity: reached ? 1 : 0.4 }}
            >
              <code className="d1-mono" style={{ fontSize: 32 }}>
                {c}
                {reached && i < 2 ? ` → ${t}` : ""}
              </code>
              {taken && <b style={{ fontSize: 30 }}>runs: {label}</b>}
            </div>
          );
        })}
        <Terminal lines={r.out} />
        <p className="d1-hint">
          Checked top to bottom. The first true branch runs and the rest are skipped.
        </p>
      </div>
    </div>
  );
}

/* ───────── switch ───────── */

const DAYS = ["Sat", "Sun", "Mon", "Tue", "Wed", "Thu", "Fri"] as const;

function Switch() {
  const [day, setDay] = useState(0);
  const [brk, setBrk] = useState(true);
  const body = (b: boolean) =>
    `switch (day) {\n    case 0:\n        console.log("Weekend");${b ? "\n        break;" : ""}\n    case 1:\n        console.log("Start of week");${b ? "\n        break;" : ""}\n    default:\n        console.log("Midweek");\n}`;
  const code = `var day = ${day};\n${body(brk)}`;
  const r = useMemo(() => runProgram(code), [code]);
  return (
    <div className="d1-col">
      <div className="d1-row" style={{ gap: 10, flexWrap: "wrap", alignItems: "center" }}>
        {DAYS.slice(0, 3).map((d, i) => (
          <Choice key={d} on={i === day} onClick={() => setDay(i)}>
            {i} · {d}
          </Choice>
        ))}
        <Seg
          label="break"
          value={brk ? "on" : "off"}
          onChange={(v) => setBrk(v === "on")}
          options={[
            { id: "on", label: "with break" },
            { id: "off", label: "break removed" },
          ]}
        />
      </div>
      <div className="d1-row" style={{ gap: 32 }}>
        <div className="d1-grow">
          <CodeView code={code} size="sm" />
        </div>
        <div className="d1-col d1-grow">
          <Terminal lines={r.out} />
          {!brk && r.out.length > 1 && (
            <Callout kind="mistake">
              Without <code>break</code> the code falls through into the next case.
            </Callout>
          )}
          <p className="d1-small">
            switch compares with <b>strict equality</b> (<code>===</code>): <code>"1"</code> will
            not match <code>case 1</code>.
          </p>
        </div>
      </div>
    </div>
  );
}

/* ───────── ternary ───────── */

function Ternary() {
  const [age, setAge] = useState(25);
  const code = `var age = ${age};\nvar price = age < 12 ? 20 : age < 60 ? 50 : 30;\nconsole.log(price);`;
  const r = useMemo(() => runProgram(code), [code]);
  const parts = [
    ["condition", "age < 12", age < 12],
    ["second condition", "age < 60", age < 60],
  ] as const;
  return (
    <div className="d1-col">
      <div className="d1-row" style={{ alignItems: "center", gap: 18 }}>
        <span className="d1-cap">age</span>
        <input
          className="d1-range"
          type="range"
          min={1}
          max={90}
          value={age}
          aria-label="age"
          onChange={(e) => setAge(Number(e.target.value))}
        />
        <b className="d1-mono" style={{ fontSize: 40 }}>
          {age}
        </b>
      </div>
      <div className="d1-row" style={{ gap: 28 }}>
        <div className="d1-grow">
          <LiveCode code={code} size="sm" />
        </div>
        <div className="d1-col d1-grow">
          <div className="d1-row" style={{ gap: 14, alignItems: "center", flexWrap: "wrap" }}>
            {parts.map(([n, c, t]) => (
              <div key={c} className={`d1-card ${t ? "is-soft" : "is-ghost"}`}>
                <span className="d1-cap">{n}</span>
                <code className="d1-mono" style={{ fontSize: 28 }}>
                  {c} → {String(t)}
                </code>
              </div>
            ))}
          </div>
          <p className="d1-note">
            <code>condition ? ifTrue : ifFalse</code>, and the answer is an expression, so it can
            sit inside an assignment. Chain them for more choices, but keep them readable.
          </p>
          <p className="d1-lead">
            price = <b>{r.out[0]}</b> EGP
          </p>
        </div>
      </div>
    </div>
  );
}

/* ───────── loops ───────── */

function LoopLab({ kinds }: { kinds: LoopKind[] }) {
  const [kind, setKind] = useState<LoopKind>(kinds[0] as LoopKind);
  const [start, setStart] = useState(kinds.includes("do") ? 10 : 1);
  const [limit, setLimit] = useState(5);
  const [skip, setSkip] = useState<number | undefined>(undefined);
  const [brk, setBrk] = useState<number | undefined>(undefined);
  const [i, setI] = useState(0);
  const cfg = {
    kind,
    start,
    limit,
    ...(kind === "for" && skip !== undefined ? { skipAt: skip } : {}),
    ...(kind === "for" && brk !== undefined ? { breakAt: brk } : {}),
  };
  const code = loopCode(cfg);
  const { events, output } = useMemo(() => loopEvents(cfg), [kind, start, limit, skip, brk]); // eslint-disable-line react-hooks/exhaustive-deps
  const last = events.length - 1;
  const ev = events[Math.min(i, last)];
  useEffect(() => setI(0), [kind, start, limit, skip, brk]);
  const seen = events
    .slice(0, i + 1)
    .filter((e) => e.out !== undefined)
    .map((e) => e.out as string);
  const phaseText: Record<string, string> = {
    init: "Start: set up the counter once.",
    check: `Check the condition: ${ev?.i} < ${limit} is ${String(ev?.cond)}.`,
    body: "The body runs and prints the counter.",
    update: "Update: the counter moves on.",
    skip: "continue: skip the rest of this round.",
    break: "break: leave the loop right now.",
    exit: "The condition is false, so the loop ends.",
  };
  return (
    <div className="d1-col" style={{ gap: 14 }}>
      <div className="d1-row" style={{ gap: 14, flexWrap: "wrap", alignItems: "center" }}>
        <Seg
          label="loop"
          value={kind}
          onChange={setKind}
          options={kinds.map((k) => ({ id: k, label: k === "do" ? "do…while" : k }))}
        />
        <span className="d1-cap">start</span>
        <input
          className="d1-range"
          type="range"
          min={0}
          max={12}
          value={start}
          aria-label="start"
          onChange={(e) => setStart(Number(e.target.value))}
        />
        <b className="d1-mono">{start}</b>
        <span className="d1-cap">limit</span>
        <input
          className="d1-range"
          type="range"
          min={1}
          max={12}
          value={limit}
          aria-label="limit"
          onChange={(e) => setLimit(Number(e.target.value))}
        />
        <b className="d1-mono">{limit}</b>
      </div>
      {kind === "for" && (
        <div className="d1-row" style={{ gap: 10, alignItems: "center" }}>
          <Choice
            on={skip !== undefined}
            onClick={() => setSkip(skip === undefined ? start + 1 : undefined)}
          >
            continue at {start + 1}
          </Choice>
          <Choice
            on={brk !== undefined}
            onClick={() => setBrk(brk === undefined ? start + 2 : undefined)}
          >
            break at {start + 2}
          </Choice>
        </div>
      )}
      <div className="d1-row" style={{ gap: 28 }}>
        <div className="d1-grow">
          <CodeView code={code} size="sm" />
        </div>
        <div className="d1-col d1-grow">
          <div className="d1-card is-soft" key={i}>
            <span className="d1-cap">counter i</span>
            <b className="d1-mono" style={{ fontSize: 56 }}>
              {ev?.i}
            </b>
            <p className="d1-small">{ev ? phaseText[ev.phase] : ""}</p>
          </div>
          <Terminal lines={seen} />
          {i >= last && output.length === 0 && (
            <Callout kind="tip">
              The body never ran.{" "}
              {kind === "do"
                ? ""
                : "A while loop checks first, so a false start means zero rounds."}
            </Callout>
          )}
          {kind === "do" && i >= last && output.length > 0 && start >= limit && (
            <Callout kind="tip">
              do…while runs the body once before checking, even though {start} &lt; {limit} was
              false.
            </Callout>
          )}
        </div>
      </div>
      <StepBar index={i} last={last} onIndex={setI} autoMs={600} />
    </div>
  );
}

function WhileSlide() {
  return <LoopLab kinds={["while", "do"]} />;
}

/* ───────── communicating with the user ───────── */

const TOOLS = [
  {
    id: "alert",
    code: `alert("Welcome!");`,
    ret: "undefined",
    say: "Tells the user something. Nothing comes back.",
    ui: "OK",
  },
  {
    id: "confirm",
    code: `var ok = confirm("Delete it?");`,
    ret: "true / false",
    say: "Asks a yes / no question. OK gives true, Cancel gives false.",
    ui: "OK · Cancel",
  },
  {
    id: "prompt",
    code: `var name = prompt("Your name?");`,
    ret: "string / null",
    say: "Asks for text. Always text, and null on Cancel.",
    ui: "[ input ] OK · Cancel",
  },
  {
    id: "log",
    code: `console.log("debug", 42);`,
    ret: "—",
    say: "Writes to the developer console. For you, not for the user.",
    ui: "DevTools",
  },
  {
    id: "writeln",
    code: `document.writeln("Hello page");`,
    ret: "—",
    say: "Writes into the page. Calling it after the page has loaded replaces the whole page.",
    ui: "the page",
  },
] as const;

function UserMethods() {
  const [id, setId] = useState<(typeof TOOLS)[number]["id"]>("alert");
  const t = TOOLS.find((x) => x.id === id) ?? (TOOLS[0] as (typeof TOOLS)[number]);
  return (
    <div className="d1-col">
      <div className="d1-row" style={{ gap: 10, flexWrap: "wrap" }}>
        {TOOLS.map((x) => (
          <Choice key={x.id} on={x.id === id} onClick={() => setId(x.id)}>
            <code>{x.id}</code>
          </Choice>
        ))}
      </div>
      <div className="d1-row" style={{ gap: 30 }} key={id}>
        <div className="d1-col d1-grow">
          <CodeView code={t.code} size="md" />
          <p className="d1-lead">{t.say}</p>
          <p className="d1-small">
            Returns: <code>{t.ret}</code>
          </p>
        </div>
        <div className="d1-card d1-center" style={{ width: 560, minHeight: 300, gap: 18 }}>
          <span className="d1-cap">What the user sees</span>
          <div className="d1-card is-ink" style={{ minWidth: 380 }}>
            <p style={{ margin: 0, font: "600 28px var(--font-sans)" }}>
              {id === "alert"
                ? "Welcome!"
                : id === "confirm"
                  ? "Delete it?"
                  : id === "prompt"
                    ? "Your name?"
                    : id === "log"
                      ? "debug 42"
                      : "Hello page"}
            </p>
            <code className="d1-mono" style={{ opacity: 0.7 }}>
              {t.ui}
            </code>
          </div>
        </div>
      </div>
    </div>
  );
}

function Kiosk() {
  const [age, setAge] = useState("25");
  const [ok, setOk] = useState(true);
  const [run, setRun] = useState(0);
  return (
    <div className="d1-col" style={{ gap: 14 }}>
      <div className="d1-row" style={{ gap: 14, alignItems: "center", flexWrap: "wrap" }}>
        <span className="d1-cap">prompt answer</span>
        {["8", "25", "70", "abc"].map((a) => (
          <Choice key={a} on={a === age} onClick={() => (setAge(a), setRun((n) => n + 1))}>
            <code>{a}</code>
          </Choice>
        ))}
        <span className="d1-cap">confirm</span>
        <Seg
          label="confirm"
          value={ok ? "ok" : "cancel"}
          onChange={(v) => (setOk(v === "ok"), setRun((n) => n + 1))}
          options={[
            { id: "ok", label: "OK" },
            { id: "cancel", label: "Cancel" },
          ]}
        />
      </div>
      <TraceView
        key={`${age}${ok}${run}`}
        demo={DEMOS.miniApp}
        size="sm"
        showDialogs
        prompts={[age]}
        confirms={[ok]}
      />
    </div>
  );
}

/* ───────── playground ───────── */

const PRESETS: [string, string][] = [
  [
    "Ticket price",
    `var age = 25;\nvar price = age < 12 ? 20 : age < 60 ? 50 : 30;\nconsole.log("Price:", price);`,
  ],
  ["Table of 7", `for (var i = 1; i <= 5; i++) {\n    console.log("7 x " + i + " = " + 7 * i);\n}`],
  ["Types", `console.log(typeof "5", typeof 5, typeof null);\nconsole.log("5" + 2, "5" - 2);`],
  ["Endless loop", `while (true) {\n    console.log("never ends");\n}`],
];

function Playground() {
  const [code, setCode] = useState((PRESETS[0] as [string, string])[1]);
  const [res, setRes] = useState<TraceResult | null>(null);
  const [busy, setBusy] = useState(false);
  const run = async () => {
    setBusy(true);
    setRes(await runEdited({ code, probes: [], watch: [] }));
    setBusy(false);
  };
  return (
    <div className="d1-row" style={{ gap: 28 }}>
      <div className="d1-col d1-grow">
        <div className="d1-row" style={{ gap: 10, flexWrap: "wrap" }}>
          {PRESETS.map(([n, c]) => (
            <Choice key={n} on={c === code} onClick={() => (setCode(c), setRes(null))}>
              {n}
            </Choice>
          ))}
        </div>
        <CodeEditor value={code} onChange={setCode} size="sm" />
        <div className="d1-row">
          <Btn primary disabled={busy} onClick={run}>
            {busy ? "Running…" : "Run"}
          </Btn>
        </div>
      </div>
      <div className="d1-col" style={{ width: 640 }}>
        <Terminal lines={res ? res.out.slice(0, 12) : []} error={res?.error} empty="press Run" />
        {res && res.out.length > 12 && <p className="d1-hint">…{res.out.length - 12} more lines</p>}
        <p className="d1-hint">
          alert, prompt and confirm are simulated here, nothing pops up. Runaway code is stopped
          after 2 seconds.
        </p>
      </div>
    </div>
  );
}

/* ───────── quiz ───────── */

export const QUIZ_ITEMS: readonly QuizItem[] = [
  {
    code: `console.log("5" + 3);`,
    options: ["8", "53", "NaN", "Error"],
    correct: "53",
    why: "One side is a string, so + joins text.",
  },
  {
    code: `console.log("5" - 3);`,
    options: ["53", "2", "NaN", "-2"],
    correct: "2",
    why: '- only does maths, so "5" becomes 5.',
  },
  {
    code: `console.log(typeof null);`,
    options: ["null", "undefined", "object", "number"],
    correct: "object",
    why: "A famous historical quirk of the language.",
  },
  {
    code: `console.log(1 + 2 + "3");`,
    options: ["33", "123", "6", "NaN"],
    correct: "33",
    why: 'Left to right: 1 + 2 is 3, then 3 + "3" joins to "33".',
  },
  {
    code: `console.log(0 || 10);`,
    options: ["0", "10", "true", "false"],
    correct: "10",
    why: "|| returns the first truthy operand. 0 is falsy.",
  },
  {
    code: `console.log("10" < "9");`,
    options: ["true", "false", "NaN", "Error"],
    correct: "true",
    why: 'Strings compare as text: "1" comes before "9".',
  },
  {
    code: `var x = 3;\nconsole.log(x++);`,
    options: ["3", "4", "undefined", "Error"],
    correct: "3",
    why: "Postfix hands out the old value, then adds 1.",
  },
  {
    code: `console.log(0 == "");`,
    options: ["true", "false", "NaN", "Error"],
    correct: "true",
    why: "== converts both sides to numbers: 0 == 0.",
  },
];

/* ───────── recap ───────── */

const STATIONS = [
  ["Story", "JavaScript adds behaviour to HTML + CSS and runs in an engine."],
  ["Include", "Inline, internal or an external file, after the elements it needs."],
  ["Variables", "Named boxes. Declare with var, name in camelCase."],
  ["Datatypes", "Seven primitives plus objects. typeof tells you which."],
  ["Operators", "+ adds or joins; - * / % ** do maths."],
  ["Coercion", "Types convert automatically. Convert on purpose with Number()."],
  ["More operators", "Assignment, ++, comparison, === over ==, && and ||."],
  ["Control flow", "if / switch / ternary decide. for / while repeat."],
  ["The user", "prompt asks, confirm checks, alert tells, writeln shows."],
] as const;

function Recap() {
  const [seen, setSeen] = useState<number[]>([]);
  const [cur, setCur] = useState(0);
  return (
    <div className="d1-col">
      <div className="d1-row" style={{ gap: 10, flexWrap: "wrap" }}>
        {STATIONS.map(([t], i) => (
          <Choice
            key={t}
            on={i === cur}
            tone={seen.includes(i) && i !== cur ? "good" : undefined}
            onClick={() => (setCur(i), setSeen((s) => (s.includes(i) ? s : [...s, i])))}
          >
            {String(i + 1).padStart(2, "0")} {t}
          </Choice>
        ))}
      </div>
      <div className="d1-card is-soft" key={cur} style={{ minHeight: 220 }}>
        <h3 className="d1-h3">{STATIONS[cur]?.[0]}</h3>
        <p className="d1-lead">{STATIONS[cur]?.[1]}</p>
      </div>
      <p className="d1-hint">
        {seen.length} of {STATIONS.length} stations reviewed. Tomorrow: functions.
      </p>
    </div>
  );
}

export const partCSlides: SlideDefinition[] = [
  slide("day-1-if-else", "if / else if / else", (p) => (
    <Lesson {...p} kicker={K.p8} title="if / else if / else: follow the branch">
      <IfElse />
    </Lesson>
  )),
  slide("day-1-switch", "switch", (p) => (
    <Lesson {...p} kicker={K.p8} title="switch and fall-through">
      <Switch />
    </Lesson>
  )),
  slide("day-1-ternary", "Ternary operator", (p) => (
    <Lesson {...p} kicker={K.p8} title="Ternary: a one-line decision">
      <Ternary />
    </Lesson>
  )),
  slide("day-1-for", "for loop", (p) => (
    <Lesson {...p} kicker={K.p8} title="for: step through every round">
      <LoopLab kinds={["for"]} />
    </Lesson>
  )),
  slide("day-1-while", "while and do...while", (p) => (
    <Lesson {...p} kicker={K.p8} title="while vs do…while: check first or last?">
      <WhileSlide />
    </Lesson>
  )),
  slide("day-1-user-methods", "Ways to communicate", (p) => (
    <Lesson {...p} kicker={K.p9} title="Five ways to talk to the user">
      <UserMethods />
    </Lesson>
  )),
  slide("day-1-confirm-writeln", "confirm and document.writeln", (p) => (
    <Lesson {...p} kicker={K.p9} title="Put it together: a ticket kiosk">
      <Kiosk />
    </Lesson>
  )),
  slide("day-1-playground", "Playground", (p) => (
    <Lesson {...p} kicker="Day 01 · Practice" title="Your turn: the playground">
      <Playground />
    </Lesson>
  )),
  slide("day-1-quiz", "Quiz", (p) => (
    <Lesson {...p} kicker="Day 01 · Practice" title="Predict the output">
      <Quiz items={QUIZ_ITEMS} />
    </Lesson>
  )),
  slide("day-1-recap", "Recap", (p) => (
    <Lesson {...p} kicker="Day 01 · Recap" title="Nine stations, one picture">
      <Recap />
    </Lesson>
  )),
];
