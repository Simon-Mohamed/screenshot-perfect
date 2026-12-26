import { CoverSlide } from "../presentation/FoundationSlides";
import { SlideLayout } from "../presentation/SlideLayout";
import { Lesson, PartOpener } from "../presentation/lesson-kit";
import { slide } from "../presentation/lesson-helpers";
import type { Deck, SlideDefinition } from "../presentation/types";
import { Quiz, type QuizItem } from "./day-1-ui";
import { S } from "./day-4-data";
import {
  AstBuilder,
  BrowserEngines,
  CompileViz,
  EngineMap,
  ErrorTimeline,
  ExecDemo,
  PipelineFlow,
  RuntimeBoard,
  TwoKinds,
  WhereRuns,
} from "./day-4-flow";
import { HoistMatrix, Journey, SCENES, ScopeScene, SceneTabs, type JStep } from "./day-4-scope";
import { HotLab, MachineTabs, SampleMachine } from "./day-4-viz";

/** What a sample prints, in the short form used by the quizzes: error messages reduce to their name. */
export const short = (sample: string): string =>
  (S[sample]?.out ?? []).map((l) => l.replace(/^(\w+Error): .*/, "$1")).join(", ");

const q = (sample: string, options: string[], why: string): QuizItem => ({
  code: S[sample]?.code ?? "",
  options,
  correct: short(sample),
  why,
});

export const QUIZZES: Record<string, QuizItem[]> = {
  pipeline: [
    q(
      "parseError",
      ["Line 1, Line 2", "Line 1, SyntaxError", "SyntaxError", "Line 1"],
      "Parsing fails before execution begins, so not even Line 1 runs.",
    ),
    q(
      "runtimeError",
      ["SyntaxError", "Line 1, null, TypeError", "Line 1, null, Line 2", "Line 1, TypeError"],
      "The syntax is valid, so execution starts. It stops at the first statement that fails; Line 2 never runs.",
    ),
  ],
  ec: [
    q(
      "order",
      [
        "a starts, a ends, b runs",
        "a starts, b runs, a ends",
        "b runs, a starts, a ends",
        "a starts, b runs",
      ],
      "b() is pushed on top of a(), finishes and is popped, and only then can a() continue.",
    ),
    q(
      "hoistVar",
      ["undefined, 10", "10, 10", "ReferenceError", "undefined, undefined"],
      "The creation phase gave x the value undefined. The assignment only happens during execution, on line 2.",
    ),
  ],
  runtime: [
    q(
      "order2",
      ["A, B, C", "A, C, B", "B, A, C", "C, A, B"],
      "Even with a 0 ms delay the callback waits in the queue until the call stack is empty, so the synchronous code finishes first.",
    ),
  ],
  scope: [
    q(
      "blockVar",
      ["10", "undefined", "ReferenceError", "null"],
      "var ignores blocks: x belongs to the enclosing scope.",
    ),
    q(
      "blockLet",
      ["10", "undefined", "ReferenceError", "null"],
      "let is block scoped, so x does not exist outside the braces.",
    ),
    q(
      "shadow",
      ["5, 10", "5, 5", "10, 5", "10, 10"],
      "The inner x shadows the outer one only inside test(). The global x never changed.",
    ),
  ],
  hoist: [
    q(
      "hoistMix",
      ["undefined, hi, ReferenceError", "undefined, hi, 21", "ReferenceError", "city, hi, 21"],
      "var is undefined, the function is complete, and let sits in its dead zone.",
    ),
    q(
      "fnVar",
      ["hello", "TypeError", "ReferenceError", "undefined"],
      "var test is undefined at that moment, and calling undefined is a TypeError.",
    ),
    q(
      "fnLet",
      ["hello", "TypeError", "ReferenceError", "undefined"],
      "let test is in the temporal dead zone: even reading the name throws a ReferenceError.",
    ),
  ],
  closure: [
    q(
      "closure",
      ["1, 2, 3", "1, 1, 1", "0, 1, 2", "undefined, undefined, undefined"],
      "The returned function keeps booking()'s environment, so counter keeps counting.",
    ),
    q(
      "closureTwo",
      ["1, 2, 1", "1, 2, 3", "1, 2, 2", "1, 1, 1"],
      "Each booking() call creates a new environment, so b starts again from its own counter.",
    ),
  ],
  final: [
    q(
      "parseError",
      ["SyntaxError", "Line 1, SyntaxError", "Line 1, Line 2", "Line 2"],
      "Syntax errors are found while parsing, before execution begins.",
    ),
    q(
      "order",
      [
        "a starts, a ends, b runs",
        "a starts, b runs, a ends",
        "b runs, a starts, a ends",
        "a starts, b runs",
      ],
      "The call stack is last in, first out.",
    ),
    q(
      "order2",
      ["A, B, C", "A, C, B", "B, A, C", "C, A, B"],
      "Callbacks run only when the call stack is empty.",
    ),
    q(
      "thisLostStrict",
      ["10", "undefined, undefined", "undefined, TypeError", "TypeError"],
      "In strict mode a plain call has this = undefined, and reading a property of undefined throws.",
    ),
    q("blockLet", ["10", "undefined", "ReferenceError", "null"], "let stays inside its block."),
    q(
      "hoistMix",
      ["undefined, hi, ReferenceError", "undefined, hi, 21", "ReferenceError", "city, hi, 21"],
      "Creation phase: var undefined, function complete, let uninitialized.",
    ),
    q(
      "closureBank",
      ["150, 175, ReferenceError", "150, 175, 175", "150, 175, undefined", "ReferenceError"],
      "balance lives in a remembered environment that only deposit can reach.",
    ),
  ],
};

const part = (n: string, id: string, question: string, blurb: string): SlideDefinition =>
  slide(id, `Part ${n}`, (p) => (
    <PartOpener {...p} part={n} title={question} blurb={blurb} topics={[]} />
  ));

const check = (id: string, kicker: string, key: string): SlideDefinition =>
  slide(id, "Quick check", (p) => (
    <Lesson {...p} kicker={kicker} title="Predict, then check">
      <div className="d4-quizwrap">
        <Quiz items={QUIZZES[key] ?? []} />
      </div>
    </Lesson>
  ));

const lesson = (
  id: string,
  title: string,
  kicker: string,
  heading: string,
  body: React.ReactNode,
): SlideDefinition =>
  slide(id, title, (p) => (
    <Lesson {...p} kicker={kicker} title={heading}>
      {body}
    </Lesson>
  ));

const RECAP: JStep[] = [
  {
    id: "engine",
    label: "Engine",
    take: (
      <>
        An engine (V8, SpiderMonkey, JavaScriptCore) parses, compiles, executes and optimizes your
        code. Syntax errors stop everything before it runs; runtime errors stop it midway.
      </>
    ),
    sample: "runtimeError",
  },
  {
    id: "anatomy",
    label: "Stack & heap",
    take: (
      <>
        The <b>call stack</b> tracks what is running; the <b>heap</b> stores objects. Variables hold
        values or addresses.
      </>
    ),
    sample: "anatomy",
  },
  {
    id: "ec",
    label: "Contexts",
    take: (
      <>
        Code runs inside an <b>execution context</b>: first a <b>creation phase</b> (bindings are
        set up), then an <b>execution phase</b> (lines run).
      </>
    ),
    sample: "phaseDemo",
  },
  {
    id: "runtime",
    label: "Runtime",
    take: (
      <>
        Timers and events belong to the <b>browser</b>. Their callbacks wait in the queue until the{" "}
        <b>event loop</b> sees an empty call stack.
      </>
    ),
    sample: "order2",
  },
  {
    id: "this",
    label: "this",
    take: (
      <>
        <code>this</code> depends on how the function is called. A plain call gets the global
        object, or <code>undefined</code> in strict mode.
      </>
    ),
    sample: "thisLostStrict",
  },
  {
    id: "scope",
    label: "Scope",
    take: (
      <>
        Global, function and block scope. Lookups walk <b>outward</b> along the scope chain, decided
        by where code is <b>written</b>.
      </>
    ),
    sample: "scope",
  },
  {
    id: "hoist",
    label: "Hoisting",
    take: (
      <>
        Hoisting is the creation phase at work: <code>var</code> starts as <code>undefined</code>,
        functions are complete, <code>let</code>/<code>const</code> wait in the dead zone.
      </>
    ),
    sample: "hoistMix",
  },
  {
    id: "closure",
    label: "Closures",
    take: (
      <>
        A function keeps the environment where it was created, even after the outer function has
        finished.
      </>
    ),
    sample: "closureBank",
  },
];

export const day4Deck: Deck = {
  day: 4,
  displayDay: 5,
  title: "JavaScript · Day 5",
  slides: [
    slide("day-4-welcome", "JavaScript · Day 5", (p) => (
      <SlideLayout {...p} theme="red" kicker="Information Technology Institute" cover>
        <div className="cover-content">
          <div className="slide-kicker cover-kicker">Instructor-led training · ITI Menoufia</div>
          <h1 className="slide-title-lg">
            JavaScript
            <br />
            <span className="cover-title-soft">Day 05</span>
          </h1>
          <p className="slide-body-lg cover-description">
            Inside the JavaScript engine: how code is parsed, compiled and executed, how the call
            stack and execution contexts work, how the browser runs callbacks, and why scope,
            hoisting and closures behave as they do.
          </p>
          <div className="cover-status">
            <span className="status-dot" />
            <span className="slide-caption">Day 05 of 06</span>
          </div>
        </div>
      </SlideLayout>
    )),

    /* ── Part 01 · what is a JavaScript engine ── */
    part(
      "01",
      "day-4-part-engine",
      "What is a JavaScript engine?",
      "The program that reads your JavaScript and makes it run.",
    ),
    lesson(
      "day-4-engines",
      "JavaScript engines",
      "Part 01 · The engine",
      "Every browser ships an engine",
      <BrowserEngines />,
    ),

    /* ── Part 02 · how is code executed ── */
    part(
      "02",
      "day-4-part-pipeline",
      "What happens to our code once it enters the engine?",
      "From the moment it arrives until it runs.",
    ),
    lesson(
      "day-4-pipeline",
      "From source code to running program",
      "Part 02 · Execution pipeline",
      "The journey of your code",
      <PipelineFlow />,
    ),
    lesson(
      "day-4-parse-lab",
      "Parsing and the AST",
      "Part 02 · A. Parsing",
      "Parsing: text becomes a tree",
      <AstBuilder />,
    ),
    lesson(
      "day-4-errors",
      "Syntax vs runtime errors",
      "Part 02 · A. Parsing",
      "Syntax error vs runtime error",
      <ErrorTimeline />,
    ),
    lesson(
      "day-4-compile",
      "Interpretation, compilation, JIT",
      "Part 02 · B. Compilation",
      "Interpreter, compiler, or both?",
      <CompileViz />,
    ),
    lesson(
      "day-4-exec",
      "Execution",
      "Part 02 · C. Execution",
      "Execution: the prepared code runs",
      <ExecDemo />,
    ),
    lesson(
      "day-4-hot",
      "Hot functions",
      "Part 02 · D. Optimization",
      "Hot code gets faster while it runs",
      <HotLab />,
    ),
    check("day-4-check-pipeline", "Part 02 · Check", "pipeline"),

    /* ── Part 03 · anatomy ── */
    part(
      "03",
      "day-4-part-anatomy",
      "What is inside a JavaScript engine?",
      "Two memory areas do most of the work.",
    ),
    lesson(
      "day-4-engine-map",
      "Engine anatomy",
      "Part 03 · Anatomy",
      "Call stack and heap",
      <EngineMap />,
    ),
    lesson(
      "day-4-anatomy",
      "Stack and heap in action",
      "Part 03 · Anatomy",
      "Where do values and objects live?",
      <SampleMachine id="anatomy" heapTitle="HEAP" labels={false} codeWidth={520} zoom={1.3} />,
    ),

    /* ── Part 04 · execution context ── */
    part(
      "04",
      "day-4-part-ec",
      "Does JavaScript run code directly inside the call stack?",
      "Not exactly. Code needs a place of its own.",
    ),
    lesson(
      "day-4-ec-where",
      "Where does code run?",
      "Part 04 · Execution context",
      "Code runs inside an execution context",
      <WhereRuns />,
    ),
    lesson(
      "day-4-ec-kinds",
      "Global and function contexts",
      "Part 04 · Execution context",
      "Two kinds of execution context",
      <TwoKinds />,
    ),
    lesson(
      "day-4-ec-phases",
      "Creation and execution phase",
      "Part 04 · Two phases",
      "Every context is built, then run",
      <SampleMachine id="phaseDemo" zoom={1.3} codeWidth={430} />,
    ),
    lesson(
      "day-4-ec-example",
      "Global context in detail",
      "Part 04 · Two phases",
      "Example 1: a global context",
      <SampleMachine id="ec1" codeWidth={500} zoom={1.25} />,
    ),
    lesson(
      "day-4-stack",
      "Function contexts and the call stack",
      "Part 04 · Two phases",
      "Example 2: invoking a function",
      <SampleMachine id="ec2" codeWidth={520} zoom={1.1} />,
    ),
    check("day-4-check-ec", "Part 04 · Check", "ec"),

    /* ── Part 05 · runtime ── */
    part(
      "05",
      "day-4-part-runtime",
      "What about timers and clicks?",
      "They are not part of the engine: the browser takes care of them.",
    ),
    lesson(
      "day-4-runtime",
      "The JavaScript runtime",
      "Part 05 · Runtime",
      "Engine, Web APIs, queue and event loop",
      <RuntimeBoard />,
    ),
    check("day-4-check-runtime", "Part 05 · Check", "runtime"),

    /* ── Part 06 · inside an execution context ── */
    part(
      "06",
      "day-4-part-inside",
      "What is inside an execution context?",
      "Variables, this, and a link to the outside world.",
    ),
    lesson(
      "day-4-ec-inside",
      "Inside an execution context",
      "Part 06 · Inside a context",
      "Variables, this and the outer reference",
      <SampleMachine id="inside" codeWidth={480} zoom={1.35} />,
    ),
    lesson(
      "day-4-this",
      "this in a function context",
      "Part 06 · this",
      "this: who is calling?",
      <div className="d2-col" style={{ gap: 8 }}>
        <MachineTabs
          tabs={[
            { id: "sloppy", label: "Classic script", sample: "thisLost" },
            { id: "strict", label: '"use strict"', sample: "thisLostStrict" },
          ]}
          codeWidth={480}
          zoom={1.3}
        />
        <p className="d1-hint">
          Assumes a classic script in a browser. In an ES module the code is strict automatically,
          so a plain call has this = undefined.
        </p>
      </div>,
    ),

    /* ── Part 07 · scope ── */
    part(
      "07",
      "day-4-part-scope",
      "Which variables can this line see?",
      "That is what scope answers.",
    ),
    lesson(
      "day-4-scope-types",
      "Three kinds of scope",
      "Part 07 · Scope",
      "Global, function and block scope",
      <SceneTabs
        codeWidth={420}
        zoom={1.3}
        tabs={[
          { id: "g", label: "Global scope", cfg: SCENES["tGlobal"]! },
          { id: "f", label: "Function scope", cfg: SCENES["tFunction"]! },
          { id: "b", label: "Block scope", cfg: SCENES["tBlock"]! },
        ]}
      />,
    ),
    lesson(
      "day-4-scope",
      "Who owns each variable",
      "Part 07 · Scope",
      "A realistic example: who owns what?",
      <ScopeScene cfg={SCENES["own"]!} codeWidth={470} compact zoom={1.1} />,
    ),
    lesson(
      "day-4-scope-chain",
      "The scope chain",
      "Part 07 · Scope chain",
      "The scope chain: lookups walk outward",
      <ScopeScene cfg={SCENES["lookup"]!} codeWidth={470} compact zoom={0.95} />,
    ),
    lesson(
      "day-4-chain-vs-stack",
      "Scope chain vs call stack",
      "Part 07 · Scope chain",
      "Call stack is not scope chain",
      <ScopeScene cfg={SCENES["chain"]!} codeWidth={420} compact zoom={1.1} />,
    ),
    lesson(
      "day-4-shadow",
      "Shadowing",
      "Part 07 · Scope chain",
      "Shadowing: the closer name wins",
      <ScopeScene cfg={SCENES["shadow"]!} codeWidth={460} zoom={1.25} />,
    ),
    check("day-4-check-scope", "Part 07 · Check", "scope"),

    /* ── Part 08 · hoisting ── */
    part(
      "08",
      "day-4-part-hoist",
      "Why can some things be used before they are declared?",
      "It is not magic: it is the creation phase.",
    ),
    lesson(
      "day-4-hoisting",
      "Hoisting and the temporal dead zone",
      "Part 08 · Hoisting",
      "Hoisting is the creation phase at work",
      <SampleMachine id="hoistMix" zoom={1.2} />,
    ),
    lesson(
      "day-4-hoist-lab",
      "var, let, const and functions",
      "Part 08 · Hoisting",
      "Same early access, different outcomes",
      <MachineTabs
        codeWidth={440}
        zoom={1.4}
        tabs={[
          { id: "var", label: "var", sample: "hoistVar" },
          { id: "let", label: "let", sample: "tdz" },
          { id: "const", label: "const", sample: "tdzConst" },
          { id: "fd", label: "function declaration", sample: "fnDecl" },
          { id: "fv", label: "var + function expr.", sample: "fnVar" },
          { id: "fl", label: "let + function expr.", sample: "fnLet" },
        ]}
      />,
    ),
    lesson(
      "day-4-hoist-matrix",
      "Hoisting summary",
      "Part 08 · Hoisting",
      "One table explains everything",
      <HoistMatrix />,
    ),
    check("day-4-check-hoist", "Part 08 · Check", "hoist"),

    /* ── Part 09 · closures ── */
    part(
      "09",
      "day-4-part-closure",
      "How can a function remember a variable after its outer function has finished?",
      "Closures.",
    ),
    lesson(
      "day-4-closure",
      "Closures",
      "Part 09 · Closures",
      "A closure keeps the environment alive",
      <SampleMachine id="closure" codeWidth={430} heapTitle="HEAP · kept alive" zoom={1.15} />,
    ),
    lesson(
      "day-4-closure-two",
      "Independent closures",
      "Part 09 · Closures",
      "Every call makes its own environment",
      <SampleMachine id="closureTwo" codeWidth={430} heapTitle="HEAP · kept alive" zoom={1.15} />,
    ),
    lesson(
      "day-4-closure-bank",
      "Private state with closures",
      "Part 09 · Closures",
      "A practical use: private state",
      <SampleMachine
        id="closureBank"
        codeWidth={450}
        heapTitle="HEAP · kept alive"
        compact
        zoom={1.1}
      />,
    ),
    check("day-4-check-closure", "Part 09 · Check", "closure"),

    /* ── finale ── */
    lesson(
      "day-4-recap",
      "Recap",
      "Day 05 · Recap",
      "The whole journey in one road",
      <Journey steps={RECAP} />,
    ),
    slide("day-4-quiz", "Final quiz", (p) => (
      <Lesson {...p} kicker="Day 05 · Practice" title="Final quiz: predict the output">
        <div className="d4-quizwrap">
          <Quiz items={QUIZZES["final"] ?? []} />
        </div>
      </Lesson>
    )),
    slide("day-4-closing", "See you in the classroom", (p) => (
      <SlideLayout {...p} theme="ink" kicker="Day 05 · Closing">
        <div className="closing-content">
          <div className="slide-kicker">End of Day 05</div>
          <h2 className="slide-title-lg">
            Questions?
            <br />
            <span className="text-primary">Time to trace some code.</span>
          </h2>
          <p className="slide-body-lg">
            Self study: predict each sample before pressing Run, then check yourself.
          </p>
        </div>
      </SlideLayout>
    )),
  ],
};
