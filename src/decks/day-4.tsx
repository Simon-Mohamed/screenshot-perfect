import { CoverSlide } from "../presentation/FoundationSlides";
import { Lesson, PartOpener, Rules } from "../presentation/lesson-kit";
import { SlideLayout } from "../presentation/SlideLayout";
import { slide } from "../presentation/lesson-helpers";
import type { Deck, SlideDefinition } from "../presentation/types";
import { Quiz, type QuizItem } from "./day-1-ui";
import { S } from "./day-4-data";
import {
  Anatomy,
  GcLab,
  HotLab,
  ParseLab,
  Pipeline,
  RuntimeBoard,
  SampleMachine,
  ScopeRings,
  StackOverflow,
  ThreeWays,
  Variants,
  type Part,
} from "./day-4-viz";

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
  engine: [
    q(
      "parseError",
      ["Line 1, Line 2", "Line 1, SyntaxError", "SyntaxError", "Line 1"],
      "Parsing fails before a single line runs, so even Line 1 never prints.",
    ),
    q(
      "runtimeError",
      [
        "SyntaxError",
        'Line 1, <button id="btn">, TypeError',
        "Line 1, Line 2",
        'Line 1, <button id="btn">, Line 2',
      ],
      "The typo is perfectly valid syntax. It only fails when that line runs, so the first two lines already printed.",
    ),
  ],
  stack: [
    q(
      "order",
      [
        "a starts, a ends, b runs",
        "a starts, b runs, a ends",
        "b runs, a starts, a ends",
        "a starts, b runs",
      ],
      "b() is pushed on top of a(), runs to its end and is popped, and only then can a() continue.",
    ),
    q(
      "overflow",
      ["undefined", "RangeError", "Nothing, it just keeps running", "SyntaxError"],
      "Every call adds an execution context that never leaves the stack until the engine's limit is hit.",
    ),
  ],
  this: [
    q(
      "thisMethod",
      ["48", "undefined", "NaN", "TypeError"],
      "Called as jonas.calcAge(), this is jonas, so this.year is 1989.",
    ),
    q(
      "thisStrict",
      ["undefined", "true", "window", "TypeError"],
      "A plain function call in strict mode has no owner: this is undefined.",
    ),
    q(
      "thisLostStrict",
      ["10", "undefined, undefined", "undefined, TypeError", "TypeError"],
      "this is undefined, and reading a property of undefined throws.",
    ),
  ],
  scope: [
    q(
      "blockVar",
      ["10", "undefined", "ReferenceError", "null"],
      "var ignores blocks: x belongs to the whole enclosing function (here, the global scope).",
    ),
    q(
      "blockLet",
      ["10", "undefined", "ReferenceError", "null"],
      "let is block scoped, so x does not exist outside the if.",
    ),
    q(
      "shadow",
      ["5, 10", "5, 5", "10, 5", "10, 10"],
      "The inner x shadows the outer one only inside test(). The global x was never touched.",
    ),
  ],
  hoist: [
    q(
      "hoistMix",
      ["undefined, hi, ReferenceError", "undefined, hi, 21", "ReferenceError", "city, hi, 21"],
      "var is undefined, the function is complete, and let sits in the dead zone.",
    ),
    q(
      "fnVar",
      ["hello", "TypeError", "ReferenceError", "undefined"],
      "var test is undefined at that point, and calling undefined is a TypeError.",
    ),
    q(
      "fnLet",
      ["hello", "TypeError", "ReferenceError", "undefined"],
      "let test is in its dead zone, so the very access throws a ReferenceError.",
    ),
  ],
  closure: [
    q(
      "closure",
      ["0, 1, 2", "0, 0, 0", "1, 2, 3", "undefined, undefined, undefined"],
      "The returned function keeps counter alive and shares it between calls.",
    ),
    q(
      "closureTwo",
      ["0, 1, 0", "0, 1, 2", "0, 1, 1", "0, 0, 0"],
      "Each booking() call makes its own counter, so b starts at 0 again.",
    ),
  ],
  final: [
    q(
      "parseError",
      ["SyntaxError", "Line 1, SyntaxError", "Line 1, Line 2", "Line 2"],
      "Syntax errors are found while parsing, before execution begins.",
    ),
    q(
      "hoistVar",
      ["undefined, 10", "10, 10", "ReferenceError", "undefined, undefined"],
      "The declaration is hoisted with undefined; the assignment happens on line 2.",
    ),
    q(
      "tdz",
      ["undefined", "5", "ReferenceError", "null"],
      "let x is hoisted too, but cannot be read before its declaration line.",
    ),
    q(
      "thisLost",
      ["10", "undefined", "TypeError", "null"],
      "In sloppy mode a plain call uses the global object as this, and a top-level var lives on it.",
    ),
    q(
      "shadow",
      ["5, 10", "5, 5", "10, 5", "10, 10"],
      "Shadowing hides the outer variable without changing it.",
    ),
    q(
      "refs",
      ["47", "46", "undefined", "ReferenceError"],
      "friend and me point to the same object in the heap.",
    ),
    q(
      "closureTwo",
      ["0, 1, 0", "0, 1, 2", "0, 1, 1", "0, 0, 0"],
      "Every call to booking() creates a new closure with a fresh counter.",
    ),
    q(
      "strictDup",
      ["7", "SyntaxError", "9", "ReferenceError"],
      "Strict mode forbids duplicate parameter names, and it is caught at parse time.",
    ),
  ],
};

const part = (
  n: string,
  id: string,
  title: string,
  blurb: string,
  topics: string[],
): SlideDefinition =>
  slide(id, `Part ${n}: ${title}`, (p) => (
    <PartOpener {...p} part={n} title={title} blurb={blurb} topics={topics} />
  ));

const check = (id: string, kicker: string, key: string): SlideDefinition =>
  slide(id, "Quick check", (p) => (
    <Lesson {...p} kicker={kicker} title="Predict, then check">
      <Quiz items={QUIZZES[key] ?? []} />
    </Lesson>
  ));

const ENGINE_PARTS: Part[] = [
  {
    id: "stack",
    tag: "memory 1",
    title: "Call stack",
    body: (
      <>
        <p>
          Where code <b>runs</b>. Think of a stack of plates: the engine only ever works on the top
          plate, and a new function call puts a new plate on top.
        </p>
        <p>
          One stack means one thing at a time: JavaScript is <code>single threaded</code>.
        </p>
      </>
    ),
  },
  {
    id: "heap",
    tag: "memory 2",
    title: "Heap",
    body: (
      <>
        <p>
          Where <b>objects</b> live. A big, unstructured warehouse: you get a shelf, and you keep
          only the shelf number.
        </p>
        <p>
          Variables hold that number (a reference), not the object itself. We return to this in Part
          07.
        </p>
      </>
    ),
  },
  {
    id: "env",
    tag: "not the engine",
    title: "The runtime around it",
    body: (
      <>
        <p>
          The engine alone cannot run timers or touch the page. The browser adds{" "}
          <code>Web APIs</code>, a callback queue and the event loop. We will see them move in a
          minute.
        </p>
      </>
    ),
  },
];

const EC_PARTS: Part[] = [
  {
    id: "global",
    tag: "one per program",
    title: "Global execution context",
    body: (
      <>
        <p>
          Created once, for all <b>top-level code</b>: code that is not inside any function. It is
          the bottom plate of the stack and it stays until the program ends.
        </p>
      </>
    ),
  },
  {
    id: "fn",
    tag: "one per call",
    title: "Function execution context",
    body: (
      <>
        <p>
          Every time a function is <b>called</b>, a brand new context is created for that call. Call
          it three times, get three separate contexts, each with its own variables.
        </p>
      </>
    ),
  },
  {
    id: "creation",
    tag: "phase 1",
    title: "Creation phase",
    body: (
      <>
        <p>
          Before running a context, the engine scans it and <b>registers every name</b>: variables,
          functions and parameters. This is the root of hoisting.
        </p>
      </>
    ),
  },
  {
    id: "exec",
    tag: "phase 2",
    title: "Execution phase",
    body: (
      <>
        <p>
          Now the lines run top to bottom: assignments fill in values, calls push new contexts,{" "}
          <code>return</code> pops them.
        </p>
      </>
    ),
  },
];

const INSIDE_PARTS: Part[] = [
  {
    id: "ve",
    tag: "1",
    title: "Variable environment",
    body: (
      <>
        <p>
          All <code>var</code>, <code>let</code>, <code>const</code> declarations, the function
          declarations and the special <code>arguments</code> object of this context.
        </p>
      </>
    ),
  },
  {
    id: "chain",
    tag: "2",
    title: "Scope chain",
    body: (
      <>
        <p>
          A reference to the variables of the <b>outer</b> scopes, so the context knows where to
          keep looking when a name is not found locally.
        </p>
      </>
    ),
  },
  {
    id: "this",
    tag: "3",
    title: "this keyword",
    body: (
      <>
        <p>
          Decided by <b>how the function is called</b> (who is the caller), not by where it is
          written. Arrow functions are the exception and borrow it from outside.
        </p>
      </>
    ),
  },
];

const AGENDA: Part[] = [
  {
    id: "1",
    tag: "01",
    title: "The JavaScript engine",
    body: (
      <p>
        Where does your code actually go? Parse, compile, optimize, and the browser runtime that
        surrounds it.
      </p>
    ),
  },
  {
    id: "2",
    tag: "02",
    title: "Execution context and the call stack",
    body: <p>The invisible box created for every function call, and the stack that tracks them.</p>,
  },
  {
    id: "3",
    tag: "03",
    title: "this and strict mode",
    body: (
      <p>
        Who is calling decides what <code>this</code> is. And a stricter dialect that turns silent
        bugs into errors.
      </p>
    ),
  },
  {
    id: "4",
    tag: "04",
    title: "Scope and the scope chain",
    body: (
      <p>
        Which variables can this line see? Global, function and block scope, and how lookups walk
        outwards.
      </p>
    ),
  },
  {
    id: "5",
    tag: "05",
    title: "Hoisting and the TDZ",
    body: (
      <p>
        Why can you call a function before it is written, and why does <code>let</code> refuse?
      </p>
    ),
  },
  {
    id: "6",
    tag: "06",
    title: "Closures",
    body: (
      <p>A function that remembers the place where it was born, even after that place is gone.</p>
    ),
  },
  {
    id: "7",
    tag: "07",
    title: "Memory and garbage collection",
    body: <p>Stack versus heap, values versus references, and how unused memory is reclaimed.</p>,
  },
];

const RECAP: Part[] = [
  {
    id: "1",
    tag: "01",
    title: "Engine",
    body: (
      <p>
        Parse → compile → execute → optimize. Syntax errors die in parsing; runtime errors appear
        later. Timers and events belong to the browser runtime.
      </p>
    ),
  },
  {
    id: "2",
    tag: "02",
    title: "Context & stack",
    body: (
      <p>
        One execution context per call, created in two phases, stacked last in, first out. Too many
        frames: stack overflow.
      </p>
    ),
  },
  {
    id: "3",
    tag: "03",
    title: "this",
    body: (
      <p>
        Method call: the owner. Plain call: <code>undefined</code> in strict mode, the global object
        otherwise. Arrow: inherited.
      </p>
    ),
  },
  {
    id: "4",
    tag: "04",
    title: "Scope",
    body: (
      <p>
        Lexical: decided by where code is written. <code>var</code> is function scoped,{" "}
        <code>let</code> and <code>const</code> are block scoped. Lookups walk outwards.
      </p>
    ),
  },
  {
    id: "5",
    tag: "05",
    title: "Hoisting",
    body: (
      <p>
        Functions: fully hoisted. <code>var</code>: <code>undefined</code>. <code>let</code>/
        <code>const</code>: dead zone until their line.
      </p>
    ),
  },
  {
    id: "6",
    tag: "06",
    title: "Closures",
    body: (
      <p>
        A function keeps the variables of the scope it was created in, privately, for as long as the
        function lives.
      </p>
    ),
  },
  {
    id: "7",
    tag: "07",
    title: "Memory",
    body: (
      <p>
        Primitives are copied by value, objects are shared by reference. Unreachable objects are
        collected; forgotten references leak.
      </p>
    ),
  },
];

export const day4Deck: Deck = {
  day: 4,
  title: "JavaScript · Day 4",
  slides: [
    { id: "day-4-welcome", title: "JavaScript · Day 4", component: CoverSlide },
    slide("day-4-agenda", "Agenda", (p) => (
      <Lesson {...p} kicker="Day 04 · Agenda" title="Behind the scenes of your code">
        <Anatomy parts={AGENDA} />
      </Lesson>
    )),

    /* ── Part 01 · the engine ── */
    part(
      "01",
      "day-4-part-engine",
      "The JavaScript engine",
      "Your code is just text until an engine turns it into something a processor can run.",
      [
        "Call stack and heap",
        "Interpreter, compiler, JIT",
        "Parsing and the AST",
        "The browser runtime",
      ],
    ),
    slide("day-4-engine", "What is an engine", (p) => (
      <Lesson {...p} kicker="Part 01 · Engine" title="An engine has two memory areas">
        <Anatomy parts={ENGINE_PARTS} />
      </Lesson>
    )),
    slide("day-4-three-ways", "Interpreter, compiler, JIT", (p) => (
      <Lesson {...p} kicker="Part 01 · Engine" title="Three ways to run code">
        <ThreeWays />
      </Lesson>
    )),
    slide("day-4-pipeline", "From source code to running program", (p) => (
      <Lesson {...p} kicker="Part 01 · Engine" title="The pipeline inside a modern engine">
        <Pipeline />
      </Lesson>
    )),
    slide("day-4-parse-lab", "Parsing and the AST", (p) => (
      <Lesson {...p} kicker="Part 01 · Engine" title="Parsing: text becomes a tree">
        <ParseLab />
      </Lesson>
    )),
    slide("day-4-errors", "Syntax vs runtime errors", (p) => (
      <Lesson {...p} kicker="Part 01 · Engine" title="When does the error appear?">
        <Variants
          items={[
            {
              id: "syntax",
              label: "Syntax error",
              sample: "parseError",
              caption: (
                <>
                  Parsing fails, so <b>nothing</b> runs. Not even Line 1.
                </>
              ),
            },
            {
              id: "runtime",
              label: "Runtime error",
              sample: "runtimeError",
              caption: (
                <>
                  A valid program that fails <b>while running</b>. Lines before it already did their
                  work.
                </>
              ),
            },
          ]}
        />
      </Lesson>
    )),
    slide("day-4-hot", "Hot functions", (p) => (
      <Lesson {...p} kicker="Part 01 · Engine" title="Hot code gets faster while it runs">
        <HotLab />
      </Lesson>
    )),
    slide("day-4-runtime", "The JavaScript runtime", (p) => (
      <Lesson {...p} kicker="Part 01 · Engine" title="The engine is not alone">
        <RuntimeBoard />
      </Lesson>
    )),
    check("day-4-check-engine", "Part 01 · Check", "engine"),

    /* ── Part 02 · execution context and the call stack ── */
    part(
      "02",
      "day-4-part-ec",
      "Execution context and the call stack",
      "Every piece of running code lives inside a box. The call stack keeps track of those boxes.",
      [
        "Global and function contexts",
        "Creation and execution phases",
        "The call stack",
        "Stack overflow",
      ],
    ),
    slide("day-4-ec-what", "Execution contexts", (p) => (
      <Lesson
        {...p}
        kicker="Part 02 · Execution context"
        title="A box for every piece of running code"
      >
        <Anatomy parts={EC_PARTS} />
      </Lesson>
    )),
    slide("day-4-ec-inside", "Inside an execution context", (p) => (
      <Lesson
        {...p}
        kicker="Part 02 · Execution context"
        title="Three things live in every context"
      >
        <Anatomy parts={INSIDE_PARTS} />
      </Lesson>
    )),
    slide("day-4-stack", "Execution contexts and the call stack", (p) => (
      <Lesson {...p} kicker="Part 02 · Call stack" title="Watch the call stack grow and shrink">
        <SampleMachine id="stack" />
      </Lesson>
    )),
    slide("day-4-overflow", "Stack overflow", (p) => (
      <Lesson {...p} kicker="Part 02 · Call stack" title="What if it never stops growing?">
        <StackOverflow />
      </Lesson>
    )),
    check("day-4-check-stack", "Part 02 · Check", "stack"),

    /* ── Part 03 · this and strict mode ── */
    part(
      "03",
      "day-4-part-this",
      "this and strict mode",
      "The same function can mean different things depending on who calls it.",
      ["this by call style", "Lost this", "Strict mode"],
    ),
    slide("day-4-this", "this by call style", (p) => (
      <Lesson {...p} kicker="Part 03 · this" title="Who is calling decides this">
        <Variants
          items={[
            {
              id: "method",
              label: "Method call",
              sample: "thisMethod",
              caption: (
                <>
                  Called as <code>jonas.calcAge()</code>: <code>this</code> is the object before the
                  dot.
                </>
              ),
            },
            {
              id: "plain",
              label: "Plain call",
              sample: "thisSloppy",
              caption: (
                <>
                  A plain call has no owner. In sloppy mode <code>this</code> falls back to the
                  global object.
                </>
              ),
            },
            {
              id: "strict",
              label: "Plain call (strict)",
              sample: "thisStrict",
              caption: (
                <>
                  With <code>"use strict"</code> there is no fallback: <code>this</code> is{" "}
                  <code>undefined</code>.
                </>
              ),
            },
            {
              id: "arrow",
              label: "Arrow function",
              sample: "thisArrow",
              caption: (
                <>
                  An arrow has no <code>this</code> of its own. It uses the one from where it was
                  written.
                </>
              ),
            },
          ]}
        />
      </Lesson>
    )),
    slide("day-4-this-lost", "A function that lost its this", (p) => (
      <Lesson {...p} kicker="Part 03 · this" title="One plain call, two very different results">
        <Variants
          items={[
            {
              id: "sloppy",
              label: "Sloppy mode",
              sample: "thisLost",
              caption: (
                <>
                  A top-level <code>var</code> lives on the global object, so this lucky call finds{" "}
                  <code>x</code>.
                </>
              ),
            },
            {
              id: "strict",
              label: "Strict mode",
              sample: "thisLostStrict",
              caption: (
                <>
                  <code>this</code> is <code>undefined</code>, and <code>undefined.x</code> throws.
                  Strict mode exposes the bug.
                </>
              ),
            },
          ]}
        />
      </Lesson>
    )),
    slide("day-4-strict", "Strict mode", (p) => (
      <Lesson
        {...p}
        kicker="Part 03 · Strict mode"
        title="Strict mode turns silent mistakes into errors"
      >
        <Variants
          items={[
            {
              id: "g1",
              label: "x = 5 (sloppy)",
              sample: "sloppyGlobal",
              caption: (
                <>
                  Forgot <code>var</code>? Sloppy mode quietly creates a global variable.
                </>
              ),
            },
            {
              id: "g2",
              label: "x = 5 (strict)",
              sample: "strictGlobal",
              caption: (
                <>
                  Strict mode refuses: assigning to an undeclared name is a{" "}
                  <code>ReferenceError</code>.
                </>
              ),
            },
            {
              id: "d1",
              label: "Duplicate parameter",
              sample: "sloppyDup",
              caption: (
                <>
                  Sloppy mode lets the second <code>a</code> win: 3 + 4.
                </>
              ),
            },
            {
              id: "d2",
              label: "Duplicate (strict)",
              sample: "strictDup",
              caption: <>Strict mode rejects it while parsing: nothing runs at all.</>,
            },
          ]}
        />
      </Lesson>
    )),
    check("day-4-check-this", "Part 03 · Check", "this"),

    /* ── Part 04 · scope ── */
    part(
      "04",
      "day-4-part-scope",
      "Scope and the scope chain",
      "Scope answers one question: from this line, which variables can I see?",
      ["Global, function, block", "var versus let and const", "The scope chain", "Shadowing"],
    ),
    slide("day-4-block", "var vs let and const", (p) => (
      <Lesson {...p} kicker="Part 04 · Scope" title="Blocks only fence in let and const">
        <Variants
          items={[
            {
              id: "var",
              label: "var",
              sample: "blockVar",
              caption: (
                <>
                  <code>var</code> is function scoped: curly braces of an <code>if</code> do not
                  contain it.
                </>
              ),
            },
            {
              id: "let",
              label: "let",
              sample: "blockLet",
              caption: (
                <>
                  <code>let</code> is block scoped: gone outside the braces.
                </>
              ),
            },
            {
              id: "const",
              label: "const",
              sample: "blockConst",
              caption: (
                <>
                  <code>const</code> behaves like <code>let</code>: block scoped.
                </>
              ),
            },
          ]}
        />
      </Lesson>
    )),
    slide("day-4-scope-rings", "Variable lookup", (p) => (
      <Lesson {...p} kicker="Part 04 · Scope" title="Lookups walk outwards, never inwards">
        <ScopeRings />
      </Lesson>
    )),
    slide("day-4-scope", "The scope chain follows where code is written", (p) => (
      <Lesson {...p} kicker="Part 04 · Scope chain" title="The scope chain, step by step">
        <SampleMachine id="scope" codeWidth={560} />
      </Lesson>
    )),
    slide("day-4-shadow", "Shadowing", (p) => (
      <Lesson {...p} kicker="Part 04 · Scope" title="Shadowing: a closer name wins">
        <Variants
          items={[
            {
              id: "s",
              label: "Same name, two scopes",
              sample: "shadow",
              caption: (
                <>
                  The inner <code>x</code> hides the outer one inside <code>test()</code>. It never
                  changes it.
                </>
              ),
            },
          ]}
        />
      </Lesson>
    )),
    slide("day-4-chain-vs-stack", "Scope chain vs call stack", (p) => (
      <Lesson {...p} kicker="Part 04 · Scope chain" title="Called order is not written order">
        <SampleMachine id="chain" codeWidth={560} />
      </Lesson>
    )),
    check("day-4-check-scope", "Part 04 · Check", "scope"),

    /* ── Part 05 · hoisting ── */
    part(
      "05",
      "day-4-part-hoist",
      "Hoisting and the TDZ",
      "Names are registered before the first line runs. What you can do with them depends on how they were declared.",
      ["var, let, const, functions", "Temporal dead zone", "Function declaration vs expression"],
    ),
    slide("day-4-hoist-table", "Three outcomes before declaration", (p) => (
      <Lesson {...p} kicker="Part 05 · Hoisting" title="Using a name too early">
        <Variants
          items={[
            {
              id: "var",
              label: "var",
              sample: "hoistVar",
              caption: (
                <>
                  Hoisted and set to <code>undefined</code>. No error, just no value yet.
                </>
              ),
            },
            {
              id: "let",
              label: "let / const",
              sample: "tdz",
              caption: (
                <>Hoisted, but locked in the temporal dead zone until the declaration runs.</>
              ),
            },
            {
              id: "none",
              label: "never declared",
              sample: "notDefined",
              caption: (
                <>
                  Not registered at all: a different error, <code>is not defined</code>.
                </>
              ),
            },
          ]}
        />
      </Lesson>
    )),
    slide("day-4-hoisting", "Hoisting and the temporal dead zone", (p) => (
      <Lesson {...p} kicker="Part 05 · Hoisting" title="The creation phase, in action">
        <SampleMachine id="hoistMix" />
      </Lesson>
    )),
    slide("day-4-tdz", "Temporal dead zone", (p) => (
      <Lesson {...p} kicker="Part 05 · Hoisting" title="Why let refuses to be early">
        <SampleMachine id="tdz" />
        <Rules
          items={[
            { title: "Why hoisting?", text: "Functions can call each other regardless of order." },
            { title: "Why a TDZ?", text: "It catches bugs that var would hide as undefined." },
          ]}
        />
      </Lesson>
    )),
    slide("day-4-fn-forms", "Function declaration vs expression", (p) => (
      <Lesson {...p} kicker="Part 05 · Hoisting" title="Declaration or expression?">
        <Variants
          items={[
            {
              id: "decl",
              label: "Declaration",
              sample: "fnDecl",
              caption: (
                <>
                  Hoisted <b>with its body</b>. Calling it early works.
                </>
              ),
            },
            {
              id: "var",
              label: "var + function",
              sample: "fnVar",
              caption: (
                <>
                  Only the <code>var</code> is hoisted, as <code>undefined</code>. Calling undefined
                  is a <code>TypeError</code>.
                </>
              ),
            },
            {
              id: "let",
              label: "let + function",
              sample: "fnLet",
              caption: (
                <>
                  The <code>let</code> is in its dead zone: a <code>ReferenceError</code>.
                </>
              ),
            },
          ]}
        />
      </Lesson>
    )),
    check("day-4-check-hoist", "Part 05 · Check", "hoist"),

    /* ── Part 06 · closures ── */
    part(
      "06",
      "day-4-part-closure",
      "Closures",
      "A function remembers where it was born, even after its birthplace is long gone.",
      ["The backpack", "Independent counters"],
    ),
    slide("day-4-closure", "Closures: the function keeps its backpack", (p) => (
      <Lesson {...p} kicker="Part 06 · Closures" title="Closures: the function keeps its backpack">
        <SampleMachine id="closure" codeWidth={500} heapTitle="HEAP · kept alive" />
      </Lesson>
    )),
    slide("day-4-closure-two", "Independent closures", (p) => (
      <Lesson {...p} kicker="Part 06 · Closures" title="Every call makes a private backpack">
        <SampleMachine id="closureTwo" codeWidth={500} heapTitle="HEAP · kept alive" />
      </Lesson>
    )),
    slide("day-4-closure-idea", "Closure in one sentence", (p) => (
      <Lesson {...p} kicker="Part 06 · Closures" title="Closure, in plain words">
        <Rules
          items={[
            {
              title: "A function can read the variables of the place it was created.",
              text: "Not where it is called: where it was written.",
            },
            {
              title: "Those variables travel with it.",
              text: "Even after the outer function has returned and left the call stack.",
            },
            {
              title: "They are private.",
              text: "Nothing else can touch counter, which makes closures perfect for hidden state.",
            },
          ]}
        />
      </Lesson>
    )),
    check("day-4-check-closure", "Part 06 · Check", "closure"),

    /* ── Part 07 · memory ── */
    part(
      "07",
      "day-4-part-memory",
      "Memory and garbage collection",
      "Every value takes memory. Knowing where it lives explains copying, sharing and leaks.",
      [
        "Allocate, use, release",
        "Stack values vs heap references",
        "Garbage collection",
        "Memory leaks",
      ],
    ),
    slide("day-4-lifecycle", "Memory lifecycle", (p) => (
      <Lesson {...p} kicker="Part 07 · Memory" title="Allocate, use, release">
        <SampleMachine id="lifecycle" />
      </Lesson>
    )),
    slide("day-4-primitives", "Primitives are copied", (p) => (
      <Lesson {...p} kicker="Part 07 · Memory" title="Primitives are copied by value">
        <SampleMachine id="primitives" />
      </Lesson>
    )),
    slide("day-4-refs", "Objects are shared", (p) => (
      <Lesson {...p} kicker="Part 07 · Memory" title="Objects are shared by reference">
        <SampleMachine id="refs" codeWidth={500} />
      </Lesson>
    )),
    slide("day-4-gc", "Garbage collection", (p) => (
      <Lesson {...p} kicker="Part 07 · Memory" title="Mark and sweep: reachable means alive">
        <GcLab />
      </Lesson>
    )),
    slide("day-4-leaks", "Memory leaks", (p) => (
      <Lesson {...p} kicker="Part 07 · Memory" title="How memory leaks happen">
        <Rules
          items={[
            {
              title: "An accidental global",
              text: "Forgetting var in sloppy mode keeps a value reachable from the global object forever.",
            },
            {
              title: "A forgotten timer or listener",
              text: "Its callback stays registered, so everything it uses stays reachable.",
            },
            {
              title: "A closure holding big data",
              text: "The function lives, so its whole backpack lives too.",
            },
          ]}
        />
      </Lesson>
    )),

    /* ── finale ── */
    slide("day-4-quiz", "Final quiz", (p) => (
      <Lesson {...p} kicker="Day 04 · Practice" title="Final quiz: predict the output">
        <Quiz items={QUIZZES["final"] ?? []} />
      </Lesson>
    )),
    slide("day-4-recap", "Recap", (p) => (
      <Lesson {...p} kicker="Day 04 · Recap" title="Seven ideas to keep">
        <Anatomy parts={RECAP} />
      </Lesson>
    )),
    slide("day-4-closing", "See you in the classroom", (p) => (
      <SlideLayout {...p} theme="ink" kicker="Day 04 · Closing">
        <div className="closing-content">
          <div className="slide-kicker">End of Day 04</div>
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
