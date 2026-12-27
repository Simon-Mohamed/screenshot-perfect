import { useState } from "react";
import { Chrome, Compass, Flame, Waves } from "lucide-react";
import { CodeView, Seg, StepBar, Terminal } from "./day-1-ui";
import { Diagram, Legend, type DEdge, type DItem, type DNode, type Tone } from "./day-4-diagram";
import { AST_NODES, AST_SRC, AST_TOKENS, S } from "./day-4-data";
import { Z, splitOut } from "./day-4-viz";
import "./day-4-diagram.css";
import "./day-4.css";

/* ───────────── Part 01 · which engines exist ───────────── */

const BROWSERS = [
  {
    id: "chrome",
    name: "Chrome",
    engine: "V8",
    by: "Google",
    icon: <Chrome size={46} />,
    hue: "d4-b-chrome",
  },
  {
    id: "firefox",
    name: "Firefox",
    engine: "SpiderMonkey",
    by: "Mozilla",
    icon: <Flame size={46} />,
    hue: "d4-b-firefox",
  },
  {
    id: "safari",
    name: "Safari",
    engine: "JavaScriptCore",
    by: "Apple",
    icon: <Compass size={46} />,
    hue: "d4-b-safari",
  },
  {
    id: "edge",
    name: "Edge",
    engine: "V8",
    by: "Microsoft · Chromium-based",
    icon: <Waves size={46} />,
    hue: "d4-b-edge",
  },
] as const;

export function BrowserEngines() {
  const [id, setId] = useState<string>("chrome");
  const b = BROWSERS.find((x) => x.id === id) ?? BROWSERS[0];
  return (
    <div className="d2-col" style={{ gap: 18 }}>
      <div className="d4-browsers">
        {BROWSERS.map((x) => (
          <button
            key={x.id}
            type="button"
            className={`d4-browser ${x.hue} ${x.id === id ? "is-on" : ""}`}
            onClick={() => setId(x.id)}
          >
            <div className="d4-bw-bar">
              <i />
              <i />
              <i />
              <span>localhost</span>
            </div>
            <div className="d4-bw-body">
              <div className="d4-bw-logo">{x.icon}</div>
              <b>{x.name}</b>
              <small>{x.by}</small>
            </div>
            <div className="d4-bw-engine">{x.engine}</div>
          </button>
        ))}
      </div>
      <div className="d4-run" key={b.id}>
        <div className="d4-run-code">
          <small>your code</small>
          <code>console.log("Hello");</code>
        </div>
        <span className="d4-run-arrow">➜</span>
        <div className={`d4-run-engine ${b.hue}`}>
          <small>JavaScript engine</small>
          <b>{b.engine}</b>
          <em>inside {b.name}</em>
        </div>
        <span className="d4-run-arrow">➜</span>
        <div className="d4-run-out">
          <small>result</small>
          <code>Hello</code>
        </div>
      </div>
      <p className="d1-note d4-cap">
        The same JavaScript runs everywhere because every browser ships an engine that understands
        it. Different browser, possibly a different engine: Edge uses Chrome's V8 because it is
        built on Chromium.
      </p>
    </div>
  );
}

/* ───────────── Part 02 · the pipeline ───────────── */

const PIPE = [
  {
    id: "parse",
    t: "Parsing",
    sub: "text → tokens → AST",
    packet: "tokens + AST",
    tone: "blue" as const,
    note: "The engine reads the source text and builds a tree that describes its structure. Syntax errors are found here.",
  },
  {
    id: "compile",
    t: "Compilation",
    sub: "AST → bytecode",
    packet: "bytecode",
    tone: "blue" as const,
    note: "The tree is translated into low-level instructions the engine can run (just in time, while the program starts).",
  },
  {
    id: "exec",
    t: "Execution",
    sub: "run the instructions",
    packet: "▶ running",
    tone: "red" as const,
    note: "The prepared code finally runs and your program behaves.",
  },
  {
    id: "opt",
    t: "Optimization",
    sub: "speed up hot code",
    packet: "machine code",
    tone: "green" as const,
    note: "While the program runs, code that is used a lot is recompiled into faster machine code.",
  },
];

export function PipelineFlow() {
  const [i, setI] = useState(0);
  const stage = i === 0 ? null : PIPE[i - 1];
  const nodes: DNode[] = [
    {
      id: "src",
      x: 0,
      y: 70,
      w: 205,
      h: 130,
      tone: "grey",
      title: "Source code",
      sub: "text",
      items: i === 0 ? [{ text: AST_SRC, tone: "red" }] : [],
      empty: "sent ✓",
    },
    {
      id: "frame",
      x: 245,
      y: 0,
      w: 1015,
      h: 300,
      tone: "ink",
      frame: true,
      title: "JAVASCRIPT ENGINE",
      lit: i > 0,
    },
    ...PIPE.map<DNode>((p, k) => ({
      id: p.id,
      x: 270 + k * 250,
      y: 60,
      w: 212,
      h: 150,
      tone: p.tone,
      title: p.t,
      sub: p.sub,
      lit: i === k + 1,
      dim: i !== 0 && i !== k + 1 && i < k + 1,
      items: i === k + 1 ? [{ text: p.packet, tone: p.tone, key: p.id }] : [],
      empty: i > k + 1 ? `✓ ${p.packet}` : "waiting",
    })),
    {
      id: "err",
      x: 270,
      y: 228,
      w: 220,
      h: 62,
      tone: "red",
      dim: i !== 1,
      title: "✖ SyntaxError",
    },
  ];
  const edges: DEdge[] = [
    { from: "src", to: "parse", fromSide: "r", toSide: "l", tone: "ink", lit: i === 1 },
    { from: "parse", to: "compile", fromSide: "r", toSide: "l", tone: "ink", lit: i === 2 },
    { from: "compile", to: "exec", fromSide: "r", toSide: "l", tone: "ink", lit: i === 3 },
    { from: "exec", to: "opt", fromSide: "r", toSide: "l", tone: "ink", lit: i === 4 },
    {
      from: "opt",
      to: "exec",
      fromSide: "b",
      toSide: "b",
      tone: "green",
      label: "faster code",
      dashed: true,
      lit: i === 4,
      hide: i < 4,
    },
  ];
  return (
    <div className="d2-col" style={{ gap: 14 }}>
      <Diagram w={1260} h={310} zoom={1.33} nodes={nodes} edges={edges} />
      <p className="d1-note d4-cap" key={i}>
        {stage ? (
          <>
            <b>{stage.t}.</b> {stage.note}
          </>
        ) : (
          "Your code enters the engine as plain text. What happens to it before it can run? Step through the pipeline."
        )}
      </p>
      <StepBar index={i} last={PIPE.length} onIndex={setI} autoMs={3200} />
    </div>
  );
}

/* ───────────── Part 02 A · tokens → AST, built progressively ───────────── */

const AST_STEPS = [
  "Source code is only text. The engine has to work out its meaning.",
  "Step 1: split the text into tokens, the smallest meaningful pieces: a keyword, an identifier, an operator, a value, a semicolon.",
  "Step 2: arrange tokens into a tree. The root is the whole program.",
  "The var keyword and the semicolon form one declaration statement.",
  "= connects a name to a value: a declarator.",
  "The name token AST becomes an Identifier node.",
  'The string token becomes a Literal node holding "is Tree". The tree is complete.',
  "If the tokens cannot be arranged into a valid tree (for example var x = ;) parsing fails and nothing runs.",
];

export function AstBuilder() {
  const [i, setI] = useState(0);
  const shown = Math.max(0, Math.min(AST_NODES.length, i - 1));
  const vis = i >= 2 ? AST_NODES.slice(0, shown) : [];
  const cur = i >= 2 && i <= 6 ? AST_NODES[i - 2] : undefined;
  const nodes: DNode[] = vis.map((n) => ({
    id: n.id,
    x: n.x,
    y: n.y,
    w: 300,
    h: 70,
    tone: n.tone,
    title: n.label,
    sub: n.sub,
    lit: cur?.id === n.id,
  }));
  const edges: DEdge[] = vis
    .filter((n) => n.parent)
    .map((n) => ({
      from: n.parent as string,
      to: n.id,
      fromSide: "b" as const,
      toSide: "t" as const,
      tone: "ink" as const,
      lit: cur?.id === n.id,
    }));
  const litTokens = new Set<number>(cur ? (cur.tokens as readonly number[]) : []);
  return (
    <div className="d2-col" style={{ gap: 12 }}>
      <div className="d4-parse">
        <div className="d2-col" style={{ gap: 16, width: 520, flex: "none" }}>
          <div className="d4-src">
            <small>source</small>
            <code>{AST_SRC}</code>
          </div>
          <div className="d4-tokens">
            {AST_TOKENS.map((t, n) => (
              <div
                key={n}
                className={`d4-tok k-${n} ${i >= 1 ? "is-split" : ""} ${litTokens.has(n) ? "is-on" : ""}`}
                style={{ transitionDelay: `${i === 1 ? n * 160 : 0}ms` }}
              >
                <code>{t.text}</code>
                <small>{i >= 1 ? t.kind : ""}</small>
              </div>
            ))}
          </div>
          <Legend
            items={[
              { tone: "blue", label: "token" },
              { tone: "red", label: "AST node" },
            ]}
          />
        </div>
        <div className="d4-tree">
          <div className="d4-colhead">ABSTRACT SYNTAX TREE (AST)</div>
          <Diagram w={730} h={380} zoom={1.2} nodes={nodes} edges={edges} />
        </div>
      </div>
      <p className="d1-note d4-cap" key={i}>
        {AST_STEPS[i]}
      </p>
      <StepBar index={i} last={AST_STEPS.length - 1} onIndex={setI} autoMs={3000} />
    </div>
  );
}

/* ───────────── Part 02 A · syntax error vs runtime error: an execution timeline ───────────── */

type StmtState = "pending" | "parsing" | "ok" | "ran" | "bad" | "skipped";
interface TStep {
  note: string;
  parse: "idle" | "run" | "ok" | "fail";
  exec: "idle" | "run" | "stopped" | "never";
  st: StmtState[];
  out: string[];
}
const NEVER: StmtState = "skipped";
export const TIMELINES: Record<
  "syntax" | "runtime",
  { sample: string; stmts: string[]; steps: TStep[] }
> = {
  syntax: {
    sample: "parseError",
    stmts: ['console.log("Line 1");', "var x = ;", 'console.log("Line 2");'],
    steps: [
      {
        note: "A script with an invalid statement in the middle. Execution has not started: first the engine PARSES the whole file.",
        parse: "idle",
        exec: "idle",
        st: ["pending", "pending", "pending"],
        out: [],
      },
      {
        note: "Parsing reads statement 1: valid.",
        parse: "run",
        exec: "idle",
        st: ["ok", "pending", "pending"],
        out: [],
      },
      {
        note: "Statement 2: var x = ; the parser expected a value after =. This cannot be arranged into a tree.",
        parse: "fail",
        exec: "never",
        st: ["ok", "bad", "pending"],
        out: [],
      },
      {
        note: "Parsing failed, so execution never starts. Not even the valid first line runs: the output is only the error.",
        parse: "fail",
        exec: "never",
        st: [NEVER, "bad", NEVER],
        out: ["SyntaxError: Unexpected token ';'"],
      },
    ],
  },
  runtime: {
    sample: "runtimeError",
    stmts: [
      'console.log("Line 1");',
      'var btn = document.querySelector("button");',
      "console.log(btn);",
      'btn.addEventListener("click", …);',
      'console.log("Line 2");',
    ],
    steps: [
      {
        note: "This time every statement is valid JavaScript. Parsing comes first, as always.",
        parse: "idle",
        exec: "idle",
        st: ["pending", "pending", "pending", "pending", "pending"],
        out: [],
      },
      {
        note: "Parsing succeeds: the whole file is syntactically correct, so execution is allowed to start.",
        parse: "ok",
        exec: "idle",
        st: ["ok", "ok", "ok", "ok", "ok"],
        out: [],
      },
      {
        note: "Execution begins, line by line. Line 1 prints.",
        parse: "ok",
        exec: "run",
        st: ["ran", "ok", "ok", "ok", "ok"],
        out: ["Line 1"],
      },
      {
        note: "There is no button in the page, so querySelector returns null and btn becomes null.",
        parse: "ok",
        exec: "run",
        st: ["ran", "ran", "ok", "ok", "ok"],
        out: ["Line 1"],
      },
      {
        note: "console.log(btn) prints null. Still no error.",
        parse: "ok",
        exec: "run",
        st: ["ran", "ran", "ran", "ok", "ok"],
        out: ["Line 1", "null"],
      },
      {
        note: "btn.addEventListener: calling a method of null is impossible. TypeError, and execution stops right here.",
        parse: "ok",
        exec: "stopped",
        st: ["ran", "ran", "ran", "bad", NEVER],
        out: [
          "Line 1",
          "null",
          "TypeError: Cannot read properties of null (reading 'addEventListener')",
        ],
      },
    ],
  },
};

const MARK: Record<StmtState, string> = {
  pending: "·",
  parsing: "…",
  ok: "✓ parsed",
  ran: "▶ ran",
  bad: "✖",
  skipped: "not run",
};

export function ErrorTimeline() {
  const [kind, setKind] = useState<"syntax" | "runtime">("syntax");
  const [i, setI] = useState(0);
  const t = TIMELINES[kind];
  const s = t.steps[Math.min(i, t.steps.length - 1)] as TStep;
  const { lines, error } = splitOut(s.out);
  return (
    <div className="d2-col" style={{ gap: 12 }}>
      <Seg
        label="error kind"
        value={kind}
        onChange={(k) => {
          setKind(k);
          setI(0);
        }}
        options={[
          { id: "syntax" as const, label: "Syntax error" },
          { id: "runtime" as const, label: "Runtime error" },
        ]}
      />
      <Z z={1.25}>
        <div className="d4-tl">
          <div className="d4-tl-main">
            <div className="d4-tl-phases">
              <div className={`d4-tl-phase ph-${s.parse}`}>
                <b>1 · Parsing</b>
                <small>
                  {s.parse === "fail"
                    ? "✖ failed"
                    : s.parse === "ok"
                      ? "✓ passed"
                      : s.parse === "run"
                        ? "reading…"
                        : "waiting"}
                </small>
              </div>
              <span>➜</span>
              <div className={`d4-tl-phase ex-${s.exec}`}>
                <b>2 · Execution</b>
                <small>
                  {s.exec === "never"
                    ? "never starts"
                    : s.exec === "stopped"
                      ? "✖ stopped here"
                      : s.exec === "run"
                        ? "running line by line"
                        : "waiting"}
                </small>
              </div>
            </div>
            <div className="d4-tl-stmts">
              {t.stmts.map((x, n) => (
                <div key={n} className={`d4-stmt is-${s.st[n]}`}>
                  <span className="d4-stmt-n">{n + 1}</span>
                  <code>{x}</code>
                  <em>{MARK[s.st[n] as StmtState]}</em>
                </div>
              ))}
            </div>
          </div>
          <div style={{ width: 400, flex: "none" }}>
            <Terminal lines={lines} error={error} />
          </div>
        </div>
      </Z>
      <p className="d1-note d4-cap" key={`${kind}${i}`}>
        {s.note}
      </p>
      <StepBar index={i} last={t.steps.length - 1} onIndex={setI} autoMs={3200} />
    </div>
  );
}

/* ───────────── Part 02 B · interpretation vs compilation vs JIT ───────────── */

interface CFrame {
  note: string;
  src: number[];
  tr: DItem[];
  mc: DItem[];
  cpu: DItem[];
  edges: ("a" | "b" | "c")[];
}
const SRC_LINES = ["var total = 0;", "for (var i = 0; i < 1000; i++) {", "  total += i;", "}"];
type Way = "interp" | "comp" | "jit";
const WAYS: Record<
  Way,
  { label: string; name: string; tone: "ink" | "blue" | "green"; frames: CFrame[] }
> = {
  interp: {
    label: "Interpreter",
    name: "INTERPRETER",
    tone: "ink",
    frames: [
      {
        note: "An interpreter reads the program one statement at a time and runs each one immediately.",
        src: [],
        tr: [],
        mc: [],
        cpu: [],
        edges: [],
      },
      {
        note: "Line 1 is translated and executed right away. Starting is instant: nothing to wait for.",
        src: [0],
        tr: [{ text: "translate line 1", tone: "amber" }],
        mc: [],
        cpu: [{ text: "run ✓", tone: "green" }],
        edges: ["a", "c"],
      },
      {
        note: "The loop body is translated and executed...",
        src: [2],
        tr: [{ text: "translate line 3", tone: "amber" }],
        mc: [],
        cpu: [{ text: "run ✓", tone: "green" }],
        edges: ["a", "c"],
      },
      {
        note: "...and on the next iteration it is translated AGAIN, from scratch. 1000 iterations means 1000 translations: simple but slow for heavy code.",
        src: [2],
        tr: [
          { text: "translate again", tone: "red" },
          { text: "translation #2", tone: "red" },
        ],
        mc: [],
        cpu: [{ text: "run ✓", tone: "green" }],
        edges: ["a", "c"],
      },
    ],
  },
  comp: {
    label: "Compiler",
    name: "COMPILER",
    tone: "blue",
    frames: [
      {
        note: "A compiler translates the WHOLE program into machine code before anything runs.",
        src: [],
        tr: [],
        mc: [],
        cpu: [],
        edges: [],
      },
      {
        note: "Everything is translated first. Nothing runs yet: there is a waiting time before the first result.",
        src: [0, 1, 2, 3],
        tr: [{ text: "translating all…", tone: "blue" }],
        mc: [],
        cpu: [{ text: "waiting…", tone: "grey" }],
        edges: ["a"],
      },
      {
        note: "The machine code is ready, translated exactly once.",
        src: [],
        tr: [{ text: "done ✓", tone: "green" }],
        mc: [{ text: "machine code (whole program)", tone: "blue" }],
        cpu: [{ text: "waiting…", tone: "grey" }],
        edges: ["b"],
      },
      {
        note: "Now it runs at full speed: the loop is just machine code, with no translation inside it. Great speed, but a late start.",
        src: [],
        tr: [],
        mc: [{ text: "machine code (whole program)", tone: "blue" }],
        cpu: [{ text: "run ▶ fast", tone: "green" }],
        edges: ["c"],
      },
    ],
  },
  jit: {
    label: "JIT (modern JS)",
    name: "INTERPRETER + COMPILER",
    tone: "green",
    frames: [
      {
        note: "Just-in-Time: JavaScript engines combine both. Start like an interpreter, optimize like a compiler, all while running.",
        src: [],
        tr: [],
        mc: [],
        cpu: [],
        edges: [],
      },
      {
        note: "Instant start: the code is first translated into bytecode and executed by the interpreter.",
        src: [0, 1, 2, 3],
        tr: [{ text: "bytecode + run", tone: "amber" }],
        mc: [],
        cpu: [{ text: "run ▶", tone: "green" }],
        edges: ["a", "c"],
      },
      {
        note: "While running, the engine notices that the loop body is used again and again: hot code.",
        src: [2],
        tr: [{ text: "🔥 loop is hot", tone: "red" }],
        mc: [],
        cpu: [{ text: "run ▶", tone: "green" }],
        edges: ["a", "c"],
      },
      {
        note: "Only that hot part is compiled into optimized machine code, while the program keeps running.",
        src: [2],
        tr: [{ text: "compile hot part", tone: "blue" }],
        mc: [{ text: "machine code (hot part)", tone: "blue" }],
        cpu: [{ text: "run ▶", tone: "green" }],
        edges: ["b"],
      },
      {
        note: "From now on the loop runs the optimized machine code: quick start AND fast steady speed. Exact steps differ between engines.",
        src: [2],
        tr: [],
        mc: [{ text: "machine code (hot part)", tone: "blue" }],
        cpu: [{ text: "run ▶ fast", tone: "green" }],
        edges: ["c"],
      },
    ],
  },
};

export function CompileViz() {
  const [way, setWay] = useState<Way>("interp");
  const [i, setI] = useState(0);
  const w = WAYS[way];
  const f = w.frames[Math.min(i, w.frames.length - 1)] as CFrame;
  const nodes: DNode[] = [
    {
      id: "src",
      x: 0,
      y: 20,
      w: 410,
      h: 190,
      tone: "grey",
      title: "Your code",
      sub: "JavaScript",
      body: (
        <div className="d4-n-code" style={{ fontSize: 18 }}>
          {SRC_LINES.map((l, n) => (
            <div key={n} className={f.src.includes(n) ? "is-on" : ""}>
              {l}
            </div>
          ))}
        </div>
      ),
    },
    {
      id: "tr",
      x: 470,
      y: 20,
      w: 270,
      h: 190,
      tone: w.tone,
      title: w.name,
      sub: "translator",
      items: f.tr,
      empty: "idle",
    },
    {
      id: "mc",
      x: 800,
      y: 20,
      w: 220,
      h: 190,
      tone: "blue",
      title: "Machine code",
      sub: "what the CPU understands",
      items: f.mc,
      empty: way === "interp" ? "never kept" : "not yet",
    },
    {
      id: "cpu",
      x: 1080,
      y: 20,
      w: 180,
      h: 190,
      tone: "red",
      title: "CPU",
      sub: "runs it",
      items: f.cpu,
      empty: "idle",
    },
  ];
  const edges: DEdge[] = [
    { from: "src", to: "tr", fromSide: "r", toSide: "l", tone: "ink", lit: f.edges.includes("a") },
    {
      from: "tr",
      to: "mc",
      fromSide: "r",
      toSide: "l",
      tone: "blue",
      lit: f.edges.includes("b"),
      hide: way === "interp",
    },
    {
      from: "mc",
      to: "cpu",
      fromSide: "r",
      toSide: "l",
      tone: "red",
      lit: f.edges.includes("c") && way !== "interp",
      hide: way === "interp",
    },
    {
      from: "tr",
      to: "cpu",
      fromSide: "b",
      toSide: "b",
      tone: "red",
      lit: f.edges.includes("c") && way !== "comp",
      label: way === "jit" ? "interpreted until hot" : "executes right away",
      hide: way === "comp",
    },
  ];
  return (
    <div className="d2-col" style={{ gap: 12, paddingTop: 14 }}>
      <Seg
        label="how code runs"
        value={way}
        onChange={(x) => {
          setWay(x);
          setI(0);
        }}
        options={(Object.keys(WAYS) as Way[]).map((x) => ({ id: x, label: WAYS[x].label }))}
      />
      <Diagram w={1260} h={310} zoom={1.33} nodes={nodes} edges={edges} />
      <p className="d1-note d4-cap" key={`${way}${i}`}>
        {f.note}
      </p>
      <StepBar index={i} last={w.frames.length - 1} onIndex={setI} autoMs={3600} />
    </div>
  );
}

/* ───────────── Part 02 C · execution ───────────── */

const EXEC_STEPS = [
  {
    line: 0,
    instr: -1,
    mem: [] as string[][],
    out: [] as string[],
    note: "After parsing and compiling, the engine holds a list of low-level instructions for our three lines.",
  },
  {
    line: 1,
    instr: 0,
    mem: [["a", "undefined"]],
    out: [],
    note: "Instruction 1: a is created as a place to keep a value.",
  },
  {
    line: 1,
    instr: 1,
    mem: [["a", "2"]],
    out: [],
    note: "Instruction 2: the value 2 is stored in a. Line 1 is done.",
  },
  {
    line: 2,
    instr: 2,
    mem: [
      ["a", "2"],
      ["b", "undefined"],
    ],
    out: [],
    note: "Line 2: read a (2)...",
  },
  {
    line: 2,
    instr: 3,
    mem: [
      ["a", "2"],
      ["b", "5"],
    ],
    out: [],
    note: "...add 3, store 5 in b.",
  },
  {
    line: 3,
    instr: 4,
    mem: [
      ["a", "2"],
      ["b", "5"],
    ],
    out: ["5"],
    note: "Last instruction: call console.log with b. The program prints 5.",
  },
];
const INSTR = ["create a", "store 2 in a", "read a", "add 3, store in b", "call console.log(b)"];

export function ExecDemo() {
  const [i, setI] = useState(0);
  const s = EXEC_STEPS[Math.min(i, EXEC_STEPS.length - 1)] as (typeof EXEC_STEPS)[number];
  return (
    <div className="d2-col" style={{ gap: 12 }}>
      <Z z={1.3}>
        <div className="d4-exec">
          <div style={{ width: 480, flex: "none" }}>
            <CodeView
              code={(S["execDemo"] as { code: string }).code}
              active={s.line || undefined}
              size="sm"
            />
          </div>
          <div className="d4-instr">
            <div className="d4-colhead">INSTRUCTIONS</div>
            {INSTR.map((x, n) => (
              <div
                key={n}
                className={`d4-instr-row ${n === s.instr ? "is-on" : ""} ${n < s.instr ? "is-done" : ""}`}
              >
                <b>{n + 1}</b>
                {x}
              </div>
            ))}
          </div>
          <div className="d4-mem">
            <div className="d4-colhead">MEMORY</div>
            {s.mem.map(([n, v]) => (
              <div key={`${n}${v}`} className="d4-memrow">
                <span>{n}</span>
                <b>{v}</b>
              </div>
            ))}
            {s.mem.length === 0 && <em>nothing yet</em>}
            <div style={{ marginTop: "auto" }}>
              <Terminal lines={s.out} />
            </div>
          </div>
        </div>
      </Z>
      <p className="d1-note d4-cap" key={i}>
        {s.note}
        {i === EXEC_STEPS.length - 1 &&
          " But where do a and b live while this runs? Inside an execution context: next."}
      </p>
      <StepBar index={i} last={EXEC_STEPS.length - 1} onIndex={setI} autoMs={3000} />
    </div>
  );
}

/* ───────────── Part 03 · what is inside an engine ───────────── */

const ENGINE_STEPS = [
  {
    note: "A JavaScript engine is a program. Inside it, the parser and compiler we just met prepare your code...",
    focus: "parts",
  },
  {
    note: "...and two memory areas support the running program. First: the CALL STACK, where the engine keeps track of what is running right now.",
    focus: "stack",
  },
  {
    note: "Second: the HEAP, a large pool of memory where objects (and functions) are stored.",
    focus: "heap",
  },
  {
    note: "They work together: the stack holds small values and ADDRESSES; an address points to an object in the heap.",
    focus: "link",
  },
] as const;

export function EngineMap() {
  const [i, setI] = useState(0);
  const f = ENGINE_STEPS[i]?.focus;
  const nodes: DNode[] = [
    {
      id: "engine",
      x: 0,
      y: 0,
      w: 850,
      h: 400,
      tone: "ink",
      frame: true,
      title: "JAVASCRIPT ENGINE",
      lit: i === 0,
    },
    {
      id: "parser",
      x: 25,
      y: 45,
      w: 190,
      h: 70,
      tone: "blue",
      title: "Parser",
      sub: "text → AST",
      lit: f === "parts",
    },
    {
      id: "comp",
      x: 240,
      y: 45,
      w: 330,
      h: 80,
      tone: "blue",
      title: "Interpreter + compiler",
      sub: "AST → bytecode → machine code",
      lit: f === "parts",
    },
    {
      id: "stack",
      x: 25,
      y: 150,
      w: 360,
      h: 230,
      tone: "red",
      title: "CALL STACK",
      sub: "what is running now",
      stack: true,
      lit: f === "stack" || f === "link",
      dim: f === "heap",
      items: (
        [
          { text: "Global · user → #1", tone: "ink" },
          { text: "show() · year = 2026", tone: "red" },
        ] as DItem[]
      ).slice(0, f === "parts" ? 0 : 2),
      empty: "?",
    },
    {
      id: "heap",
      x: 465,
      y: 150,
      w: 360,
      h: 230,
      tone: "green",
      title: "HEAP",
      sub: "objects live here",
      lit: f === "heap" || f === "link",
      dim: f === "stack",
      items:
        f === "parts"
          ? []
          : [
              { text: '#1 { name: "Mona" }', tone: "green" },
              { text: "#2 ƒ show", tone: "blue" },
            ],
      empty: "?",
    },
    {
      id: "browser",
      x: 890,
      y: 0,
      w: 370,
      h: 400,
      tone: "grey",
      frame: true,
      title: "NOT THE ENGINE",
    },
    {
      id: "later",
      x: 910,
      y: 150,
      w: 330,
      h: 130,
      tone: "grey",
      dim: true,
      title: "Web APIs · queue · event loop",
      sub: "provided by the browser",
      body: <div className="d4-n-body">Part 05</div>,
    },
  ];
  const edges: DEdge[] = [
    {
      from: "stack",
      to: "heap",
      fromSide: "r",
      toSide: "l",
      tone: "green",
      label: "address",
      lit: f === "link",
      hide: f !== "link",
    },
  ];
  return (
    <div className="d2-col" style={{ gap: 12 }}>
      <Diagram w={1260} h={400} zoom={1.25} nodes={nodes} edges={edges} />
      <p className="d1-note d4-cap" key={i}>
        {ENGINE_STEPS[i]?.note}
      </p>
      <StepBar index={i} last={ENGINE_STEPS.length - 1} onIndex={setI} autoMs={3600} />
    </div>
  );
}

/* ───────────── Part 04 · does code run directly on the call stack? ───────────── */

const WHERE = [
  "Your code is only text. Does JavaScript run it directly inside the call stack?",
  "No. Code always runs inside an EXECUTION CONTEXT: an environment prepared for that piece of code.",
  "The call stack does not run code. It manages the execution contexts: the global one is pushed first.",
  "Every function call creates another execution context, pushed on top. When the function ends it is popped.",
];

export function WhereRuns() {
  const [i, setI] = useState(0);
  const nodes: DNode[] = [
    {
      id: "code",
      x: 0,
      y: 60,
      w: 330,
      h: 200,
      tone: "grey",
      title: "Your code",
      sub: "top level + function call",
      body: (
        <div className="d4-n-code">
          <div className={i >= 1 ? "is-on" : ""}>var city = "Menoufia";</div>
          <div className={i >= 1 ? "is-on" : ""}>function hi() {"{ … }"}</div>
          <div className={i >= 3 ? "is-on" : ""}>hi();</div>
        </div>
      ),
    },
    ...(i >= 1
      ? [
          {
            id: "ec",
            x: 440,
            y: 40,
            w: 330,
            h: 240,
            tone: "blue" as const,
            title: "Execution Context",
            sub: "where this code runs",
            items: [
              { text: "variables", tone: "blue" as const },
              { text: "functions", tone: "blue" as const },
              { text: "this", tone: "blue" as const },
            ],
            lit: i === 1,
          } satisfies DNode,
        ]
      : []),
    ...(i >= 2
      ? [
          {
            id: "stack",
            x: 900,
            y: 0,
            w: 330,
            h: 320,
            tone: "red" as const,
            title: "CALL STACK",
            sub: "manages the contexts",
            stack: true,
            lit: i >= 2,
            items:
              i >= 3
                ? [
                    { text: "Global context", tone: "grey" as const },
                    { text: "hi() context", tone: "red" as const },
                  ]
                : [{ text: "Global context", tone: "grey" as const }],
          } satisfies DNode,
        ]
      : []),
  ];
  const edges: DEdge[] = [
    {
      from: "code",
      to: "ec",
      fromSide: "r",
      toSide: "l",
      tone: "ink",
      label: "runs inside",
      lit: i === 1,
      hide: i < 1,
    },
    {
      from: "ec",
      to: "stack",
      fromSide: "r",
      toSide: "l",
      tone: "red",
      label: "pushed onto",
      lit: i >= 2,
      hide: i < 2,
    },
  ];
  return (
    <div className="d2-col" style={{ gap: 12 }}>
      <Diagram w={1260} h={330} zoom={1.3} nodes={nodes} edges={edges} />
      <p className="d1-note d4-cap" key={i}>
        {WHERE[i]}
      </p>
      <StepBar index={i} last={WHERE.length - 1} onIndex={setI} autoMs={3600} />
    </div>
  );
}

/* ───────────── Part 04 · global vs function execution context ───────────── */

export function TwoKinds() {
  const [k, setK] = useState<"g" | "f">("g");
  const code = (S["ec2"] as { code: string }).code;
  return (
    <div className="d2-col" style={{ gap: 14, paddingTop: 14 }}>
      <Seg
        label="kind"
        value={k}
        onChange={setK}
        options={[
          { id: "g" as const, label: "Global Execution Context (GEC)" },
          { id: "f" as const, label: "Function Execution Context (FEC)" },
        ]}
      />
      <Z z={1.25}>
        <div className="d2-row" style={{ gap: 28, flexWrap: "nowrap", alignItems: "stretch" }}>
          <div style={{ width: 600, flex: "none" }}>
            <CodeView code={code} hot={k === "g" ? [1, 2, 6, 9, 10] : [3, 4, 7]} size="sm" />
          </div>
          <div className="d2-col d2-grow" key={k} style={{ gap: 12 }}>
            {k === "g" ? (
              <>
                <div className="d4-kind tone-grey">
                  <b>Global Execution Context</b>
                  <span>created once, when the script starts</span>
                  <span>runs the TOP-LEVEL code: everything outside any function</span>
                  <span>stays at the bottom of the stack until the program ends</span>
                </div>
                <div className="d4-snaps">
                  {[
                    ["script starts", ["GEC"]],
                    ["a function is called", ["GEC", "a function"]],
                    ["script ends", []],
                  ].map(([cap, st]) => (
                    <figure key={cap as string}>
                      <div className="d4-minis">
                        {(st as string[]).map((x, n) => (
                          <span key={x} className={n === 0 ? "tone-grey" : "tone-red"}>
                            {x}
                          </span>
                        ))}
                        {(st as string[]).length === 0 && <em>stack empty</em>}
                      </div>
                      <figcaption>{cap}</figcaption>
                    </figure>
                  ))}
                </div>
              </>
            ) : (
              <>
                <div className="d4-kind tone-red">
                  <b>Function Execution Context</b>
                  <span>created every time a function is CALLED</span>
                  <span>runs the code INSIDE that function</span>
                  <span>
                    one call, one context, one after another: each is removed when its function
                    returns
                  </span>
                </div>
                <div className="d4-snaps">
                  {[
                    ["while firstFunction() runs", "firstFunction()"],
                    ["after it returns", ""],
                    ["while second() runs", "second()"],
                  ].map(([cap, fn]) => (
                    <figure key={cap}>
                      <div className="d4-minis">
                        <span className="tone-grey">GEC</span>
                        {fn && <span className="tone-red">{fn}</span>}
                      </div>
                      <figcaption>{cap}</figcaption>
                    </figure>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      </Z>
    </div>
  );
}

/* ───────────── Part 05 · the runtime: one progressive example ───────────── */

interface RFrame {
  line: number;
  note: string;
  stack: string[];
  web: string[];
  queue: string[];
  out: string[];
  edge: ("reg" | "ready" | "next" | "push")[];
}
const GC = "Global EC";
export const RUNTIME: RFrame[] = [
  {
    line: 1,
    note: "The script starts: the Global EC is pushed and the synchronous code runs on the call stack.",
    stack: [GC],
    web: [],
    queue: [],
    out: [],
    edge: [],
  },
  {
    line: 5,
    note: "document.querySelector asks the browser's DOM, one of the Web APIs. The engine itself knows nothing about pages.",
    stack: [GC, "querySelector()"],
    web: ["DOM · find <button>"],
    queue: [],
    out: [],
    edge: ["reg"],
  },
  {
    line: 6,
    note: "addEventListener hands the click callback to the browser and returns immediately. The browser now watches the button.",
    stack: [GC, "addEventListener()"],
    web: ["click → onClick()"],
    queue: [],
    out: [],
    edge: ["reg"],
  },
  {
    line: 9,
    note: "setTimeout also goes to the browser: it starts a 2 second timer and keeps the callback. The stack does not wait.",
    stack: [GC, "setTimeout()"],
    web: ["click → onClick()", "⏱ 2s → timerCb()"],
    queue: [],
    out: [],
    edge: ["reg"],
  },
  {
    line: 12,
    note: "Synchronous code keeps running meanwhile: console.log(firstName) prints Mona.",
    stack: [GC, "log()"],
    web: ["click → onClick()", "⏱ 2s → timerCb()"],
    queue: [],
    out: ["Mona"],
    edge: [],
  },
  {
    line: 12,
    note: "The script is finished: the Global EC is popped and the call stack is EMPTY. The browser keeps waiting for the timer and for a click.",
    stack: [],
    web: ["click → onClick()", "⏱ 2s → timerCb()"],
    queue: [],
    out: ["Mona"],
    edge: [],
  },
  {
    line: 10,
    note: "Two seconds later the timer completes: the browser puts timerCb() in the callback queue. It cannot jump onto the stack by itself.",
    stack: [],
    web: ["click → onClick()"],
    queue: ["timerCb()"],
    out: ["Mona"],
    edge: ["ready"],
  },
  {
    line: 10,
    note: "The event loop keeps asking one question: is the call stack empty? Yes, so it moves the first callback from the queue onto the stack.",
    stack: ["timerCb()"],
    web: ["click → onClick()"],
    queue: [],
    out: ["Mona"],
    edge: ["next", "push"],
  },
  {
    line: 10,
    note: "timerCb() runs and calls console.log, which prints Timer finished.",
    stack: ["timerCb()", "log()"],
    web: ["click → onClick()"],
    queue: [],
    out: ["Mona", "Timer finished"],
    edge: [],
  },
  {
    line: 10,
    note: "log() returns, then timerCb() returns: both contexts are popped, one after the other, and the stack is empty again.",
    stack: [],
    web: ["click → onClick()"],
    queue: [],
    out: ["Mona", "Timer finished"],
    edge: [],
  },
  {
    line: 6,
    note: "Now the user clicks the button. The browser notices and queues the registered callback: onClick().",
    stack: [],
    web: ["click → onClick()"],
    queue: ["onClick()"],
    out: ["Mona", "Timer finished"],
    edge: ["ready"],
  },
  {
    line: 7,
    note: "Stack empty again, so the event loop pushes onClick() onto the stack.",
    stack: ["onClick()"],
    web: ["click → onClick()"],
    queue: [],
    out: ["Mona", "Timer finished"],
    edge: ["next", "push"],
  },
  {
    line: 7,
    note: "onClick() calls second(), which gets its own context on top.",
    stack: ["onClick()", "second()"],
    web: ["click → onClick()"],
    queue: [],
    out: ["Mona", "Timer finished"],
    edge: [],
  },
  {
    line: 3,
    note: "second() calls console.log, which prints Second Function.",
    stack: ["onClick()", "second()", "log()"],
    web: ["click → onClick()"],
    queue: [],
    out: ["Mona", "Timer finished", "Second Function"],
    edge: [],
  },
  {
    line: 7,
    note: "Everything unwinds in reverse: log(), second(), onClick() are popped. The listener stays registered.",
    stack: [],
    web: ["click → onClick()"],
    queue: [],
    out: ["Mona", "Timer finished", "Second Function"],
    edge: [],
  },
];

export function RuntimeBoard() {
  const [i, setI] = useState(0);
  const f = RUNTIME[i] as RFrame;
  const e = (k: RFrame["edge"][number]) => f.edge.includes(k);
  const chips = (a: string[], tone: Tone): DItem[] =>
    a.map((t) => ({ text: t, tone, key: `${t}${i}` }));
  const nodes: DNode[] = [
    { id: "eng", x: 0, y: 0, w: 250, h: 400, tone: "ink", frame: true, title: "JS ENGINE" },
    {
      id: "stack",
      x: 15,
      y: 45,
      w: 220,
      h: 340,
      tone: "red",
      title: "CALL STACK",
      stack: true,
      empty: "empty",
      items: chips(f.stack, "red"),
      lit: f.edge.includes("push"),
    },
    {
      id: "br",
      x: 320,
      y: 0,
      w: 480,
      h: 400,
      tone: "grey",
      frame: true,
      title: "BROWSER · RUNTIME ENVIRONMENT",
    },
    {
      id: "web",
      x: 340,
      y: 45,
      w: 440,
      h: 150,
      tone: "blue",
      title: "WEB APIs",
      sub: "DOM · timers · events",
      row: true,
      empty: "nothing registered",
      items: chips(f.web, "blue"),
      lit: e("reg"),
    },
    {
      id: "loop",
      x: 340,
      y: 270,
      w: 160,
      h: 105,
      tone: "amber",
      title: "EVENT LOOP",
      body: (
        <div className="d4-n-body">
          <span className="d4-spin">⟳</span> stack empty?
        </div>
      ),
      lit: e("next"),
    },
    {
      id: "queue",
      x: 530,
      y: 270,
      w: 250,
      h: 105,
      tone: "red",
      title: "CALLBACK QUEUE",
      row: true,
      empty: "empty",
      items: chips(f.queue, "red"),
      lit: e("ready"),
    },
  ];
  const edges: DEdge[] = [
    {
      from: "stack",
      to: "web",
      fromSide: "r",
      toSide: "l",
      tone: "blue",
      label: "register",
      lit: e("reg"),
      dyFrom: -80,
      dyTo: 0,
    },
    {
      from: "web",
      to: "queue",
      fromSide: "b",
      toSide: "t",
      tone: "red",
      label: "ready",
      lit: e("ready"),
    },
    { from: "queue", to: "loop", fromSide: "l", toSide: "r", tone: "amber", lit: e("next") },
    {
      from: "loop",
      to: "stack",
      fromSide: "l",
      toSide: "r",
      tone: "amber",
      label: "push",
      lit: e("push"),
      dyTo: 80,
    },
  ];
  const { lines } = splitOut(f.out);
  return (
    <div className="d2-col" style={{ gap: 10 }}>
      <div className="d4-machine" style={{ ["--cs" as string]: "20px" }}>
        <div style={{ width: 640, flex: "none", gap: 10 }} className="d2-col">
          <div className="d4-compactcode">
            <CodeView
              code={(S["runtimeAsync"] as { code: string }).code}
              active={f.line}
              size="sm"
            />
          </div>
          <Terminal lines={lines} />
        </div>
        <Diagram w={810} h={400} zoom={1.1} nodes={nodes} edges={edges} />
      </div>
      <p className="d1-note d4-cap" key={i}>
        {f.note}
      </p>
      <StepBar index={i} last={RUNTIME.length - 1} onIndex={setI} autoMs={4000} />
    </div>
  );
}
