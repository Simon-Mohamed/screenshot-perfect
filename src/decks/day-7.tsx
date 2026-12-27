import type { ReactNode } from "react";
import { SlideLayout } from "../presentation/SlideLayout";
import { Lesson, PartOpener } from "../presentation/lesson-kit";
import { slide } from "../presentation/lesson-helpers";
import type { Deck, SlideDefinition } from "../presentation/types";
import { Quiz, type QuizItem } from "./day-1-ui";
import { MachineTabs } from "./day-4-viz";
import {
  ArrayLab,
  ChainWalk,
  FlatLab,
  GlobalBoxes,
  Lab,
  LoopViz,
  Morph,
  NullishTable,
  Pairing,
  ScopeMap,
  ThisBoard,
  Upgrade,
  Walk,
  codeOf,
  outOf,
  short,
} from "./day-7-viz";
import "./day-7.css";

/** Quiz item whose correct answer is what the sample really prints (day-7-out.ts). */
const q = (id: string, options: string[], why: string): QuizItem => ({
  code: codeOf(id),
  options,
  correct: short(id),
  why,
});

export const QUIZZES: Record<string, QuizItem[]> = {
  declare: [
    q(
      "reConst",
      ["Before, After", "Before, TypeError", "TypeError", "Before"],
      "const cannot be reassigned. Line 1 ran, line 3 threw, line 4 never ran.",
    ),
    q(
      "redeclLet",
      ["First, SyntaxError", "SyntaxError", "First, 2", "First, 1"],
      "Declaring a let twice is a syntax error. It is found while parsing, so even the first line never runs.",
    ),
    q(
      "constArr",
      ["TypeError", "[1, 2, 3]", "[50, 2, 3, 11]", "[50, 2, 3]"],
      "const protects the variable, not the array. Changing the contents is allowed.",
    ),
    q(
      "loopLet",
      ["3, 3, 3", "0, 1, 2", "0, 1, 2, 3", "undefined, undefined, undefined"],
      "let gives every iteration its own i, so each callback remembers its own value.",
    ),
    q(
      "windowProps",
      ["1, 2, 3", "1, undefined, undefined", "undefined, undefined, undefined", "1, 2, undefined"],
      "Only var becomes a property of window. let and const live in the global lexical scope.",
    ),
  ],
  spread: [
    q(
      "alias",
      [
        "[2, 4, 6, 8] [30, 4, 6, 8, 60]",
        "[30, 4, 6, 8, 60] [30, 4, 6, 8, 60]",
        "[30, 4, 6, 8] [30, 4, 6, 8, 60]",
        "[2, 4, 6, 8, 60] [30, 4, 6, 8, 60]",
      ],
      "arr2 = arr copies the arrow, not the array. Both names point at one array.",
    ),
    q(
      "spreadShallow",
      [
        "[1, 2, 3, [4, 5]] [1, 2, 3, [4, 5, 55], 10]",
        "[1, 2, 3, [4, 5, 55]] [1, 2, 3, [4, 5, 55], 10]",
        "[1, 2, 3, [4, 5, 55], 10] [1, 2, 3, [4, 5, 55], 10]",
        "[1, 2, 3, [4, 5]] [1, 2, 3, [4, 5]]",
      ],
      "Spread copies one level. The inner array is shared, so pushing 55 shows up in both.",
    ),
    q(
      "objMerge",
      ["{a: 1, b: 2, c: 3}", "{a: 3, b: 2, c: 3}", "{a: 3, c: 3}", "{a: 1, b: 2}"],
      "Properties are copied left to right, so the last a wins.",
    ),
  ],
  destr: [
    q(
      "defaultsNull",
      ["10, 10", "undefined, null", "10, null", "10, undefined"],
      "A default replaces undefined only. null is a real value.",
    ),
    q(
      "swap",
      ["10 20", "20 10", "20 20", "10 10"],
      "The right side builds [20, 10] first, then it is unpacked into x and y.",
    ),
    q(
      "innerRest",
      ["[2, 3, 4], 5", "[3, 4], 5", "[3, 4], 4", "[4], 5"],
      "second takes 2, the rest pattern collects what is left of that inner array: 3 and 4.",
    ),
    q(
      "objDefaults",
      [
        "omar, unknown, 0",
        "Anonymous, unknown, 0",
        "omar, undefined, undefined",
        "omar, unknown, undefined",
      ],
      "name exists, city is missing (default), a is undefined (default).",
    ),
  ],
  arrow: [
    q(
      "arrowLog",
      ["3, 3", "3, undefined", "undefined, 3", "undefined"],
      "The body logs but never returns, so r is undefined.",
    ),
    q(
      "arrowObjBad",
      ["{name: 'mona'}", "undefined", "mona", "SyntaxError"],
      "The braces are read as a function body. Wrap an object literal in parentheses to return it.",
    ),
    q(
      "thisMethods",
      ["mona, mona", "mona, ahmed", "ahmed, ahmed", "ahmed, mona"],
      "A regular method uses the object before the dot. An arrow uses the this around it: the global one.",
    ),
    q(
      "argsArrow",
      ["[1, 2, 3, 4, 5]", "ReferenceError", "undefined", "TypeError"],
      "Arrows have no arguments of their own, and at the top level there is none to borrow.",
    ),
  ],
  chain: [
    q(
      "nullishZero",
      ["5, 0, 0", "5, 10, 10", "5, 0, 10", "5, 0, undefined"],
      "?? replaces only null and undefined, so 0 survives.",
    ),
    q(
      "orZero",
      ["5, 0", "5, 10", "10, 10", "5, undefined"],
      "|| treats 0 as missing, so a valid 0 is replaced by 10.",
    ),
    q(
      "chainMissing",
      ["undefined, undefined, still running", "TypeError", "undefined, TypeError", "still running"],
      "?. stops the chain at undefined (also for a missing method call) and the program carries on.",
    ),
  ],
  array: [
    q(
      "forEach",
      ["1, 2, 3, 4, 5, 6", "1, 2, 3, 4, 5, 6, undefined", "[1, 2, 3, 4, 5, 6]", "undefined"],
      "forEach returns nothing, so result is undefined.",
    ),
    q(
      "findIdx",
      ["6, 2, undefined, -1", "6, 2, undefined, undefined", "2, 6, -1, undefined", "6, 2, -1, -1"],
      "find gives the element or undefined. findIndex gives the position or -1.",
    ),
    q(
      "flat",
      [
        "[1, 3, 4, 5, 6, 7, [10, 11]], [1, 3, 4, 5, 6, 7, 10, 11], [1, 3, 4, 5, 6, 7, 10, 11]",
        "[1, 3, 4, 5, 6, 7, 10, 11], [1, 3, 4, 5, 6, 7, 10, 11], [1, 3, 4, 5, 6, 7, 10, 11]",
        "[1, 3, [4, 5], [6, 7, [10, 11]]], [1, 3, 4, 5, 6, 7, [10, 11]], [1, 3, 4, 5, 6, 7, 10, 11]",
        "[1, 3, 4, 5, 6, 7, [10, 11]], [1, 3, 4, 5, 6, 7, [10, 11]], [1, 3, 4, 5, 6, 7, 10, 11]",
      ],
      "flat() unwraps one level by default. flat(2) and flat(Infinity) reach [10, 11].",
    ),
  ],
  final: [
    q(
      "redeclLet",
      ["SyntaxError", "First, SyntaxError", "First, 2", "2"],
      "A syntax error stops everything before line 1 runs.",
    ),
    q(
      "loopVar",
      ["0, 1, 2", "3, 3, 3", "0, 0, 0", "undefined, undefined, undefined"],
      "var shares one i, and the callbacks run after the loop ended.",
    ),
    q(
      "objMerge",
      ["{a: 1, b: 2, c: 3}", "{a: 3, b: 2, c: 3}", "{a: 3, c: 3}", "{a: 1, b: 2}"],
      "The last a wins.",
    ),
    q(
      "defaults",
      ["1 2 undefined", "1 2 0", "1 2 null", "TypeError"],
      "c is missing in the array, so its default 0 is used.",
    ),
    q(
      "arrowObj",
      [
        "{name: 'mona', age: 30}, {name: '', age: 20}",
        "undefined, undefined",
        "{name: 'mona', age: 30}, {}",
        "SyntaxError",
      ],
      "Parentheses return the object literal. The defaults fill the missing arguments.",
    ),
    q(
      "orDefault",
      ["1, ", "1, 1", ", 1", "1, undefined"],
      "|| replaces the empty string, ?? keeps it.",
    ),
    q(
      "chainError",
      ["Before, After", "Before, TypeError", "TypeError", "Before"],
      "Reading city of undefined throws. After never runs.",
    ),
    q(
      "everySome",
      ["true, true", "false, false", "false, true", "true, false"],
      "No number is above 0: every fails at once, some finds none.",
    ),
  ],
};

export const part = (n: string, id: string, title: string, blurb: string): SlideDefinition =>
  slide(id, `Part ${n}`, (p) => (
    <PartOpener {...p} part={n} title={title} blurb={blurb} topics={[]} />
  ));

export const lesson = (
  id: string,
  title: string,
  kicker: string,
  heading: string,
  body: ReactNode,
): SlideDefinition =>
  slide(id, title, (p) => (
    <Lesson {...p} kicker={kicker} title={heading}>
      <div className="d7">{body}</div>
    </Lesson>
  ));

const check = (id: string, kicker: string, key: string): SlideDefinition =>
  slide(id, "Quick check", (p) => (
    <Lesson {...p} kicker={kicker} title="Predict, then check">
      <div className="d4-quizwrap d7">
        <Quiz items={QUIZZES[key] ?? []} />
      </div>
    </Lesson>
  ));

const tick = <b style={{ color: "var(--c1)" }}>✔</b>;
const cross = (t: string) => <span style={{ color: "var(--primary)" }}>✖ {t}</span>;

function FeatureTable() {
  const rows: [string, ReactNode, ReactNode, ReactNode][] = [
    ["Redeclaration", <>{tick} allowed</>, cross("SyntaxError"), cross("SyntaxError")],
    ["Reassignment", tick, tick, cross("TypeError")],
    ["Scope", "function", "block", "block"],
    ["Hoisting", "yes · undefined", "TDZ · ReferenceError", "TDZ · ReferenceError"],
    ["On window", <>{tick} yes</>, "no", "no"],
  ];
  return (
    <table className="d7-table" style={{ width: "100%", marginTop: 10 }}>
      <thead>
        <tr>
          <th />
          <th>var</th>
          <th>let</th>
          <th>const</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((r) => (
          <tr key={r[0]}>
            <td style={{ font: "800 26px var(--font-sans)" }}>{r[0]}</td>
            <td>{r[1]}</td>
            <td>{r[2]}</td>
            <td>{r[3]}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export function SimpleTable({ head, rows }: { head: string[]; rows: ReactNode[][] }) {
  return (
    <table className="d7-table" style={{ width: "100%", marginTop: 10 }}>
      <thead>
        <tr>
          {head.map((h) => (
            <th key={h}>{h}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((r, i) => (
          <tr key={i}>
            {r.map((c, j) => (
              <td key={j} style={j === 0 ? { font: "800 26px var(--font-sans)" } : undefined}>
                {c}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

const CONST_WALK = `const arr = [1, 2, 3];
arr[0] = 50;
arr.push(11);
arr = [];`;

const ALIAS_WALK = codeOf("alias");
const SHALLOW_WALK = codeOf("spreadShallow");

export const day7Deck: Deck = {
  day: 7,
  title: "JavaScript · Day 7",
  slides: [
    slide("day-7-welcome", "JavaScript · Day 7", (p) => (
      <SlideLayout {...p} theme="red" kicker="Information Technology Institute" cover>
        <div className="cover-content">
          <div className="slide-kicker cover-kicker">Instructor-led training · ITI Menoufia</div>
          <h1 className="slide-title-lg">
            JavaScript
            <br />
            <span className="cover-title-soft">Day 07 · ES6</span>
          </h1>
          <p className="slide-body-lg cover-description">
            Modern JavaScript, part one: let and const, spread and rest, destructuring, template
            literals, arrow functions, the ?? and ?. operators, and the array methods you will use
            every day.
          </p>
          <div className="cover-status">
            <span className="status-dot" />
            <span className="slide-caption">ECMAScript 6 · Day 1 of 3</span>
          </div>
        </div>
      </SlideLayout>
    )),

    /* ── Part 01 · var, let, const ── */
    part(
      "01",
      "day-7-part-declare",
      "var, let or const?",
      "Three ways to declare a variable, and why only two of them survive.",
    ),
    lesson(
      "day-7-declare-table",
      "var, let and const",
      "Part 01 · Declarations",
      "Five differences decide everything",
      <FeatureTable />,
    ),
    lesson(
      "day-7-redeclare",
      "Redeclaration",
      "Part 01 · Declarations",
      "Declaring the same name twice",
      <Lab
        tabs={[
          {
            id: "redeclVar",
            label: "var",
            note: (
              <>
                var allows it silently: the second line just reassigns. That hides typos and name
                clashes.
              </>
            ),
          },
          {
            id: "redeclLet",
            label: "let",
            hot: [3],
            note: (
              <>
                let refuses. The engine finds the duplicate while parsing, so <b>First</b> never
                prints.
              </>
            ),
          },
          {
            id: "redeclConst",
            label: "const",
            hot: [2],
            note: <>Same rule for const: one name, one declaration per scope.</>,
          },
        ]}
      />,
    ),
    lesson(
      "day-7-reassign",
      "Reassignment",
      "Part 01 · Declarations",
      "Can the value of a name change?",
      <Lab
        tabs={[
          {
            id: "reVar",
            label: "var",
            note: <>var and let both allow any new value, even of another type.</>,
          },
          { id: "reLet", label: "let", note: <>let can be reassigned too.</> },
          {
            id: "reConst",
            label: "const",
            hot: [3],
            note: (
              <>
                const throws at <b>runtime</b>: <b>Before</b> printed, the reassignment threw,{" "}
                <b>After</b> never ran.
              </>
            ),
          },
          {
            id: "noInit",
            label: "const x;",
            hot: [2],
            note: (
              <>A const must be given its value right away. This one is caught at parse time.</>
            ),
          },
        ]}
      />,
    ),
    lesson(
      "day-7-immutable",
      "Immutable and mutable values",
      "Part 01 · Declarations",
      "Strings cannot change. Objects and arrays can.",
      <Lab
        tabs={[
          {
            id: "strIndex",
            label: "string[0] = …",
            hot: [2],
            note: (
              <>
                Strings are immutable: the assignment is silently ignored. Still <b>mona</b>.
              </>
            ),
          },
          {
            id: "strSlice",
            label: "build a new string",
            hot: [2],
            note: <>To change a string you build a new one and store it in the variable.</>,
          },
          {
            id: "objMut",
            label: "object",
            hot: [5],
            note: <>Objects are mutable: the property is changed in place.</>,
          },
          { id: "arrMut", label: "array", hot: [2], note: <>Arrays are mutable too.</> },
        ]}
      />,
    ),
    lesson(
      "day-7-const-ref",
      "const locks the variable",
      "Part 01 · Declarations",
      "const protects the arrow, not the box",
      <Walk
        code={CONST_WALK}
        steps={[
          {
            line: 1,
            note: (
              <>
                The variable <b>arr</b> points at an array in the heap. <b>const</b> will freeze
                that pointer.
              </>
            ),
            vars: [{ n: "arr", ref: "#A" }],
            heap: [{ id: "#A", v: "[1, 2, 3]" }],
          },
          {
            line: 2,
            note: <>Writing into the array does not touch the pointer. Allowed.</>,
            vars: [{ n: "arr", ref: "#A" }],
            heap: [{ id: "#A", v: "[50, 2, 3]" }],
          },
          {
            line: 3,
            note: (
              <>
                <b>push</b> changes the same array. Still allowed.
              </>
            ),
            vars: [{ n: "arr", ref: "#A" }],
            heap: [{ id: "#A", v: "[50, 2, 3, 11]" }],
          },
          {
            line: 4,
            note: (
              <>
                Pointing <b>arr</b> at a new array would move the pointer. That is what const
                forbids.
              </>
            ),
            vars: [{ n: "arr", ref: "#A" }],
            heap: [{ id: "#A", v: "[50, 2, 3, 11]" }],
            out: ["TypeError: Assignment to constant variable."],
          },
        ]}
      />,
    ),
    lesson(
      "day-7-freeze",
      "Object.freeze",
      "Part 01 · Declarations",
      "To lock the contents, freeze them",
      <Lab
        tabs={[
          {
            id: "freezeArr",
            label: "freeze an array",
            hot: [3, 4],
            note: (
              <>
                Assigning to an index is ignored silently, but <b>push</b> throws because the array
                can no longer grow.
              </>
            ),
          },
          {
            id: "freezeObj",
            label: "freeze an object",
            hot: [3, 4],
            note: (
              <>
                Changing or adding properties is silently ignored. <b>Object.isFrozen</b> confirms
                it.
              </>
            ),
          },
        ]}
      />,
    ),
    lesson(
      "day-7-scope-map",
      "Scope",
      "Part 01 · Scope",
      "Which code can see which variable?",
      <ScopeMap />,
    ),
    lesson(
      "day-7-scope-lab",
      "Scope in practice",
      "Part 01 · Scope",
      "Run the scope rules",
      <Lab
        tabs={[
          {
            id: "scopeGlobal",
            label: "global",
            note: <>Global variables are visible inside functions and blocks.</>,
          },
          {
            id: "scopeBlockVar",
            label: "var in a block",
            hot: [5],
            note: <>var ignores the braces of an if: x escapes to the surrounding scope.</>,
          },
          {
            id: "scopeBlockLet",
            label: "const in a block",
            hot: [5],
            note: <>const (and let) stay inside the block.</>,
          },
          {
            id: "scopeFnY",
            label: "in a function",
            hot: [6],
            note: <>Everything declared in a function stays in the function.</>,
          },
          {
            id: "scopeMix",
            label: "all together",
            hot: [5, 7, 10, 11],
            note: (
              <>
                z (var) escapes the if block but not the function. y belongs to the function only.
              </>
            ),
          },
        ]}
      />,
    ),
    lesson(
      "day-7-loop",
      "var and let in a loop",
      "Part 01 · Scope",
      "Why does the loop print 3, 3, 3?",
      <LoopViz />,
    ),
    lesson(
      "day-7-hoist",
      "Hoisting and the temporal dead zone",
      "Part 01 · Hoisting",
      "Same early access, different results",
      <MachineTabs
        codeWidth={440}
        zoom={1.4}
        tabs={[
          { id: "var", label: "var", sample: "hoistVar" },
          { id: "let", label: "let", sample: "tdz" },
          { id: "const", label: "const", sample: "tdzConst" },
        ]}
      />,
    ),
    lesson(
      "day-7-window",
      "The global object",
      "Part 01 · Global scope",
      "Only var lands on window",
      <GlobalBoxes />,
    ),
    lesson(
      "day-7-prefer",
      "Best practice",
      "Part 01 · Best practice",
      "Prefer const by default",
      <SimpleTable
        head={["Order of preference", "Use it when", "Example"]}
        rows={[
          [
            <span key="c" style={{ color: "var(--c1)" }}>
              1 · const
            </span>,
            "the name never points to something else (most variables)",
            "const user = { … }",
          ],
          [
            <span key="l" style={{ color: "var(--c2)" }}>
              2 · let
            </span>,
            "you really need to reassign it",
            "let total = 0",
          ],
          [
            <span key="v" style={{ color: "var(--primary)" }}>
              3 · var
            </span>,
            "old code only: avoid it in new code",
            "var i = 0",
          ],
        ]}
      />,
    ),
    check("day-7-check-declare", "Part 01 · Check", "declare"),

    /* ── Part 02 · spread ── */
    part(
      "02",
      "day-7-part-spread",
      "Spread operator",
      "Three dots that unpack an array, a string or an object, and the key to copying.",
    ),
    lesson(
      "day-7-alias",
      "Assigning an array",
      "Part 02 · Spread",
      "arr2 = arr does not copy",
      <Walk
        code={ALIAS_WALK}
        steps={[
          {
            line: 1,
            note: (
              <>
                One array is created in the heap, and <b>arr</b> points at it.
              </>
            ),
            vars: [{ n: "arr", ref: "#A" }],
            heap: [{ id: "#A", v: "[2, 4, 6, 8]" }],
          },
          {
            line: 2,
            note: (
              <>
                Assignment copies the <b>pointer</b>. There is still only one array.
              </>
            ),
            vars: [
              { n: "arr", ref: "#A" },
              { n: "arr2", ref: "#A" },
            ],
            heap: [{ id: "#A", v: "[2, 4, 6, 8]" }],
          },
          {
            line: 3,
            note: (
              <>
                Writing through <b>arr2</b> changes the shared array.
              </>
            ),
            vars: [
              { n: "arr", ref: "#A" },
              { n: "arr2", ref: "#A" },
            ],
            heap: [{ id: "#A", v: "[30, 4, 6, 8]" }],
          },
          {
            line: 4,
            note: <>Same for push. Both names see it.</>,
            vars: [
              { n: "arr", ref: "#A" },
              { n: "arr2", ref: "#A" },
            ],
            heap: [{ id: "#A", v: "[30, 4, 6, 8, 60]" }],
          },
          {
            line: 5,
            note: <>Both names print the same array.</>,
            vars: [
              { n: "arr", ref: "#A" },
              { n: "arr2", ref: "#A" },
            ],
            heap: [{ id: "#A", v: "[30, 4, 6, 8, 60]" }],
            out: ["[30, 4, 6, 8, 60] [30, 4, 6, 8, 60]"],
          },
        ]}
      />,
    ),
    lesson(
      "day-7-copies",
      "Real copies",
      "Part 02 · Spread",
      "Three ways to copy an array",
      <Lab
        tabs={[
          {
            id: "copyLoop",
            label: "loop + push",
            note: <>A new array, filled element by element. Works, but takes four lines.</>,
          },
          { id: "copySlice", label: "slice()", note: <>slice with no arguments returns a copy.</> },
          {
            id: "spreadCopy",
            label: "[...arr]",
            note: <>The shortest form: spread the elements into a new array literal.</>,
          },
        ]}
      />,
    ),
    lesson(
      "day-7-expand",
      "What ... does",
      "Part 02 · Spread",
      "It expands a collection in place",
      <Lab
        tabs={[
          {
            id: "spreadCall",
            label: "in a call",
            hot: [3],
            note: (
              <>
                <b>...arr</b> becomes four separate arguments.
              </>
            ),
          },
          {
            id: "concat",
            label: "join arrays",
            note: <>Spread replaces concat and reads left to right.</>,
          },
          {
            id: "insert",
            label: "insert items",
            note: <>Put elements before, after or in the middle while you build the array.</>,
          },
          {
            id: "spreadStr",
            label: "a string",
            note: <>Strings are iterable, so spread splits them into characters.</>,
          },
        ]}
      />,
    ),
    lesson(
      "day-7-shallow",
      "Shallow copy",
      "Part 02 · Spread",
      "Spread copies one level only",
      <Walk
        code={SHALLOW_WALK}
        steps={[
          {
            line: 1,
            note: (
              <>
                <b>arr</b> holds numbers and a pointer to the inner array #B.
              </>
            ),
            vars: [{ n: "arr", ref: "#A" }],
            heap: [
              { id: "#A", v: "[1, 2, 3, ➜ #B]" },
              { id: "#B", v: "[4, 5]" },
            ],
          },
          {
            line: 2,
            note: (
              <>
                The spread copy is a new outer array (#C), but its last slot copies the pointer to
                #B.
              </>
            ),
            vars: [
              { n: "arr", ref: "#A" },
              { n: "arr2", ref: "#C" },
            ],
            heap: [
              { id: "#A", v: "[1, 2, 3, ➜ #B]" },
              { id: "#B", v: "[4, 5]" },
              { id: "#C", v: "[1, 2, 3, ➜ #B]" },
            ],
          },
          {
            line: 3,
            note: <>Pushing 10 only changes the copy: the outer arrays are separate.</>,
            vars: [
              { n: "arr", ref: "#A" },
              { n: "arr2", ref: "#C" },
            ],
            heap: [
              { id: "#A", v: "[1, 2, 3, ➜ #B]" },
              { id: "#B", v: "[4, 5]" },
              { id: "#C", v: "[1, 2, 3, ➜ #B, 10]" },
            ],
          },
          {
            line: 4,
            note: (
              <>
                But #B is shared: pushing 55 into it shows up through <b>both</b> arrays.
              </>
            ),
            vars: [
              { n: "arr", ref: "#A" },
              { n: "arr2", ref: "#C" },
            ],
            heap: [
              { id: "#A", v: "[1, 2, 3, ➜ #B]" },
              { id: "#B", v: "[4, 5, 55]" },
              { id: "#C", v: "[1, 2, 3, ➜ #B, 10]" },
            ],
          },
          {
            line: 5,
            note: <>Both arrays show the 55.</>,
            vars: [
              { n: "arr", ref: "#A" },
              { n: "arr2", ref: "#C" },
            ],
            heap: [
              { id: "#A", v: "[1, 2, 3, ➜ #B]" },
              { id: "#B", v: "[4, 5, 55]" },
              { id: "#C", v: "[1, 2, 3, ➜ #B, 10]" },
            ],
            out: outOf("spreadShallow"),
          },
        ]}
      />,
    ),
    lesson(
      "day-7-deep",
      "Deep copy",
      "Part 02 · Spread",
      "A deep copy duplicates every level",
      <Lab
        tabs={[
          {
            id: "structured",
            label: "structuredClone",
            hot: [3, 4, 5],
            note: <>structuredClone copies nested arrays and objects. The original is untouched.</>,
          },
          {
            id: "jsonClone",
            label: "JSON round trip",
            hot: [2],
            note: (
              <>
                Also deep, but JSON drops functions and undefined, and turns dates into strings. Use
                it only for plain data.
              </>
            ),
          },
        ]}
      />,
    ),
    lesson(
      "day-7-obj-spread",
      "Spreading objects",
      "Part 02 · Spread",
      "Merge and copy objects",
      <Lab
        tabs={[
          {
            id: "objMerge",
            label: "merge",
            hot: [3],
            note: (
              <>
                Properties are copied left to right, so the last <b>a</b> wins.
              </>
            ),
          },
          {
            id: "objCopy",
            label: "shallow copy",
            hot: [7],
            note: (
              <>
                The copy has its own top level, but <b>address</b> is shared: changing it changes
                both.
              </>
            ),
          },
        ]}
      />,
    ),
    lesson(
      "day-7-spread-call",
      "Spread in a call",
      "Part 02 · Spread",
      "Pass the elements, not the array",
      <Pairing
        code={"sum(...arr)\n// same as sum(1, 2, 3)"}
        vLabel="arr"
        values={["1", "2", "3"]}
        intro={<>sum expects three separate arguments, but we have one array. Spread unpacks it.</>}
        links={[
          {
            to: "a",
            from: [0],
            val: "1",
            note: (
              <>
                The first element becomes the first argument: <b>a</b>.
              </>
            ),
          },
          {
            to: "b",
            from: [1],
            val: "2",
            note: (
              <>
                The second becomes <b>b</b>.
              </>
            ),
          },
          {
            to: "c",
            from: [2],
            val: "3",
            note: (
              <>
                The third becomes <b>c</b>. <b>Math.max(...arr)</b> works the same way.
              </>
            ),
          },
        ]}
      />,
    ),
    check("day-7-check-spread", "Part 02 · Check", "spread"),

    /* ── Part 03 · rest ── */
    part("03", "day-7-part-rest", "Rest parameter", "The same three dots, doing the opposite job."),
    lesson(
      "day-7-rest",
      "Rest parameter",
      "Part 03 · Rest",
      "Gather the remaining arguments",
      <Pairing
        code={"function sum(a, b, ...rest) {}\nsum(1, 2, 3, 4, 5, 6);"}
        vLabel="arguments"
        values={["1", "2", "3", "4", "5", "6"]}
        intro={<>Six arguments arrive. The parameters take what they need.</>}
        links={[
          {
            to: "a",
            from: [0],
            val: "1",
            note: (
              <>
                The first argument goes to <b>a</b>.
              </>
            ),
          },
          {
            to: "b",
            from: [1],
            val: "2",
            note: (
              <>
                The second goes to <b>b</b>.
              </>
            ),
          },
          {
            to: "...rest",
            from: [2, 3, 4, 5],
            val: "[3, 4, 5, 6]",
            note: (
              <>
                <b>...rest</b> collects everything left into a real array.
              </>
            ),
          },
        ]}
      />,
    ),
    lesson(
      "day-7-rest-edge",
      "Rest edge cases",
      "Part 03 · Rest",
      "Empty, and always last",
      <Lab
        tabs={[
          {
            id: "restEmpty",
            label: "no extra arguments",
            hot: [6, 7, 8],
            note: <>With nothing left over, rest is an empty array, never undefined.</>,
          },
          {
            id: "restFirst",
            label: "rest first",
            note: <>Rest has to be the last parameter: a syntax error otherwise.</>,
          },
          { id: "restTwo", label: "two rests", note: <>Only one rest parameter is allowed.</> },
        ]}
      />,
    ),
    lesson(
      "day-7-rest-vs-spread",
      "Rest or spread?",
      "Part 03 · Rest",
      "Same dots, opposite directions",
      <SimpleTable
        head={["", "Spread", "Rest"]}
        rows={[
          ["Does", "expands one collection into many values", "gathers many values into one array"],
          [
            "Where",
            "in a call, an array literal or an object literal",
            "in a parameter list or a destructuring pattern",
          ],
          [
            "Example",
            "sum(...arr)  ·  [...a, ...b]",
            "function sum(a, ...rest)  ·  [x, ...others]",
          ],
          ["Tip", "the dots are on the value", "the dots are on the receiving name, and last"],
        ]}
      />,
    ),

    /* ── Part 04 · destructuring ── */
    part(
      "04",
      "day-7-part-destr",
      "Destructuring",
      "Unpack arrays and objects into variables in a single line.",
    ),
    lesson(
      "day-7-arr-basic",
      "Array destructuring",
      "Part 04 · Arrays",
      "Positions on the left match positions on the right",
      <Pairing
        code={'const arr = ["red", "green", "blue"];\nconst [first, second, third] = arr;'}
        vLabel="arr"
        values={['"red"', '"green"', '"blue"']}
        intro={<>Instead of arr[0], arr[1], arr[2], name the positions in a pattern.</>}
        links={[
          {
            to: "first",
            from: [0],
            val: '"red"',
            note: (
              <>
                Position 0 goes to <b>first</b>.
              </>
            ),
          },
          {
            to: "second",
            from: [1],
            val: '"green"',
            note: (
              <>
                Position 1 goes to <b>second</b>.
              </>
            ),
          },
          {
            to: "third",
            from: [2],
            val: '"blue"',
            note: (
              <>
                Position 2 goes to <b>third</b>. Strings can be destructured the same way:{" "}
                <b>const [a, b, c] = "abc"</b>.
              </>
            ),
          },
        ]}
      />,
    ),
    lesson(
      "day-7-arr-skip",
      "Skipping elements",
      "Part 04 · Arrays",
      "An empty slot skips a position",
      <Pairing
        code={"const [first, , third, , fifth] = [1, 2, 3, 4, 5, 6];"}
        vLabel="array"
        values={["1", "2", "3", "4", "5", "6"]}
        intro={
          <>Commas mark positions. An empty slot between two commas means "ignore this one".</>
        }
        links={[
          {
            to: "first",
            from: [0],
            val: "1",
            note: (
              <>
                Position 0 → <b>first</b>.
              </>
            ),
          },
          {
            to: "third",
            from: [2],
            val: "3",
            note: (
              <>
                Position 1 was skipped, position 2 → <b>third</b>.
              </>
            ),
          },
          {
            to: "fifth",
            from: [4],
            val: "5",
            note: <>Positions 3 and 5 are never named, so they stay unused.</>,
          },
        ]}
      />,
    ),
    lesson(
      "day-7-arr-rest",
      "Rest in a pattern",
      "Part 04 · Arrays",
      "...rest takes everything that is left",
      <Pairing
        code={"const [, , ...rest] = [1, 2, 3, 4, 5, 6];"}
        vLabel="array"
        values={["1", "2", "3", "4", "5", "6"]}
        intro={<>Two skipped slots, then a rest element.</>}
        links={[
          {
            to: "...rest",
            from: [2, 3, 4, 5],
            val: "[3, 4, 5, 6]",
            note: (
              <>
                The first two are skipped, <b>...rest</b> gathers the other four into a new array.{" "}
                <b>const [...all] = arr</b> is a shallow copy.
              </>
            ),
          },
        ]}
      />,
    ),
    lesson(
      "day-7-arr-default",
      "Default values",
      "Part 04 · Arrays",
      "A default fills in undefined, and only undefined",
      <Lab
        tabs={[
          {
            id: "defaults",
            label: "missing element",
            hot: [1],
            note: (
              <>
                The array has no third element, so <b>c</b> gets its default, 0.
              </>
            ),
          },
          {
            id: "defaultsNull",
            label: "undefined vs null",
            hot: [1],
            note: (
              <>
                <b>undefined</b> triggers the default. <b>null</b> is a real value, so y becomes
                null.
              </>
            ),
          },
        ]}
      />,
    ),
    lesson(
      "day-7-swap",
      "Swapping",
      "Part 04 · Arrays",
      "Swap two variables without a temp",
      <Pairing
        code={"let x = 10;\nlet y = 20;\n[x, y] = [y, x];"}
        vLabel="the right side [y, x] is built first"
        values={["20 (y)", "10 (x)"]}
        intro={<>The right side is evaluated first: it is the array [20, 10].</>}
        links={[
          {
            to: "x",
            from: [0],
            val: "20",
            note: (
              <>
                Position 0 (20) goes to <b>x</b>.
              </>
            ),
          },
          {
            to: "y",
            from: [1],
            val: "10",
            note: (
              <>
                Position 1 (10) goes to <b>y</b>. Swapped, with no third variable.
              </>
            ),
          },
        ]}
      />,
    ),
    lesson(
      "day-7-nested",
      "Nested patterns",
      "Part 04 · Arrays",
      "A pattern can contain a pattern",
      <Lab
        tabs={[
          { id: "nested", label: "nested", note: <>[b, x] unpacks the inner array [2, 3].</> },
          { id: "deep", label: "deep", note: <>Follow the same shape all the way down.</> },
          {
            id: "innerRest",
            label: "inner rest",
            note: <>Rest works inside an inner pattern too.</>,
          },
          {
            id: "mixed",
            label: "mixed values",
            note: <>Skip, default, nested pattern and plain values, in one line.</>,
          },
        ]}
      />,
    ),
    lesson(
      "day-7-obj-basic",
      "Object destructuring",
      "Part 04 · Objects",
      "Objects match by name, not by position",
      <Pairing
        code={
          'const user = { name: "omar", age: 30, email: "omar@gmail.com" };\nconst { name, age } = user;'
        }
        vLabel="user"
        values={['name: "omar"', "age: 30", 'email: "…"']}
        intro={<>Order does not matter: each variable looks up the property with the same name.</>}
        links={[
          {
            to: "name",
            from: [0],
            val: '"omar"',
            note: (
              <>
                The property <b>name</b> goes to the variable <b>name</b>.
              </>
            ),
          },
          {
            to: "age",
            from: [1],
            val: "30",
            note: (
              <>
                The property <b>age</b> goes to <b>age</b>. email is simply not asked for.
              </>
            ),
          },
        ]}
      />,
    ),
    lesson(
      "day-7-obj-rename",
      "Renaming",
      "Part 04 · Objects",
      "key: newName",
      <Pairing
        code={"const { name: userName, age: userAge } = user;"}
        vLabel="user"
        values={['name: "omar"', "age: 30", 'email: "…"']}
        intro={<>Left of the colon is the property to read. Right of it is the new variable.</>}
        links={[
          {
            to: "userName",
            from: [0],
            val: '"omar"',
            note: (
              <>
                Read <b>name</b>, store it in <b>userName</b>. There is no variable called name.
              </>
            ),
          },
          {
            to: "userAge",
            from: [1],
            val: "30",
            note: (
              <>
                Read <b>age</b>, store it in <b>userAge</b>.
              </>
            ),
          },
        ]}
      />,
    ),
    lesson(
      "day-7-obj-default",
      "Defaults for objects",
      "Part 04 · Objects",
      "= fallback, for a missing or undefined property",
      <Pairing
        code={
          'const {\n  name: userName = "Anonymous",\n  city: userCity = "unknown",\n  a = 0,\n} = user;'
        }
        vLabel="user"
        values={['name: "omar"', "age: 30", "a: undefined"]}
        intro={<>Each variable can have a fallback.</>}
        links={[
          {
            to: "userName",
            from: [0],
            val: '"omar"',
            note: <>name exists, so the default "Anonymous" is not used.</>,
          },
          {
            to: "userCity",
            from: [],
            val: '"unknown"',
            note: <>user has no city property: the default is used.</>,
          },
          {
            to: "a",
            from: [2],
            val: "0",
            def: true,
            note: (
              <>
                a exists but is <b>undefined</b>, which also triggers the default.
              </>
            ),
          },
        ]}
      />,
    ),
    lesson(
      "day-7-obj-rest",
      "Rest in objects",
      "Part 04 · Objects",
      "Take some properties, keep the rest",
      <Pairing
        code={"const { id, name: userName, ...obj } = user;"}
        vLabel="user"
        values={["id: 1", 'name: "omar"', 'email: "…"', "age: 30", "address: {…}"]}
        intro={<>Pick what you need and collect everything else into one new object.</>}
        links={[
          {
            to: "id",
            from: [0],
            val: "1",
            note: (
              <>
                id → <b>id</b>.
              </>
            ),
          },
          {
            to: "userName",
            from: [1],
            val: '"omar"',
            note: (
              <>
                name → <b>userName</b>.
              </>
            ),
          },
          {
            to: "...obj",
            from: [2, 3, 4],
            val: "{email, age, address}",
            note: (
              <>
                <b>...obj</b> is a new object with the remaining properties.
              </>
            ),
          },
        ]}
      />,
    ),
    lesson(
      "day-7-obj-nested",
      "Nested objects and loops",
      "Part 04 · Objects",
      "Go deeper, assign, loop",
      <Lab
        tabs={[
          {
            id: "objNested",
            label: "nested",
            hot: [7, 8, 9],
            note: (
              <>
                Only <b>city</b> and <b>latitude</b> become variables. address and coordinates are
                just the path.
              </>
            ),
          },
          {
            id: "objAssign",
            label: "assign to existing",
            hot: [2],
            note: (
              <>
                Without declaring, wrap the statement in parentheses so {} is not read as a block.
              </>
            ),
          },
          {
            id: "objLoop",
            label: "in a loop",
            hot: [5],
            note: <>Destructuring works right in the loop header.</>,
          },
        ]}
      />,
    ),
    check("day-7-check-destr", "Part 04 · Check", "destr"),

    /* ── Part 05 · template literals ── */
    part(
      "05",
      "day-7-part-template",
      "Template literals",
      "Backticks: strings that can hold values and span lines.",
    ),
    lesson(
      "day-7-template",
      "Template literals",
      "Part 05 · Template literals",
      "Backticks instead of plus signs",
      <Lab
        tabs={[
          {
            id: "concatStr",
            label: "concatenation vs template",
            hot: [3, 4],
            note: (
              <>
                <b>{"${ }"}</b> puts a value in the text. No more quotes and + signs.
              </>
            ),
          },
          {
            id: "tplExpr",
            label: "any expression",
            hot: [3, 4],
            note: (
              <>
                Anything that produces a value works inside <b>{"${ }"}</b>: arithmetic, a ternary,
                a function call.
              </>
            ),
          },
          {
            id: "multiLine",
            label: "multiple lines",
            hot: [5, 6, 7],
            note: <>A template literal keeps real line breaks. No \n needed.</>,
          },
        ]}
      />,
    ),

    /* ── Part 06 · arrow functions ── */
    part(
      "06",
      "day-7-part-arrow",
      "Arrow functions",
      "A shorter way to write functions, with a different this.",
    ),
    lesson(
      "day-7-arrow-morph",
      "Arrow function syntax",
      "Part 06 · Arrow functions",
      "The same function, shorter every step",
      <Morph
        steps={[
          {
            code: "function add(a, b) {\n  return a + b;\n}",
            note: (
              <>
                A function <b>declaration</b>.
              </>
            ),
          },
          {
            code: "const add = function (a, b) {\n  return a + b;\n};",
            note: (
              <>
                A function <b>expression</b>: stored in a variable.
              </>
            ),
            hot: [1],
          },
          {
            code: "const add = (a, b) => {\n  return a + b;\n};",
            note: (
              <>
                Drop the word <b>function</b>, add the arrow <b>=&gt;</b>.
              </>
            ),
            hot: [1],
          },
          {
            code: "const add = (a, b) => a + b;",
            note: (
              <>
                If the body is one expression, drop the braces and <b>return</b>: it is returned
                implicitly.
              </>
            ),
            hot: [1],
          },
          { code: "const square = (x) => x * x;", note: <>One parameter…</>, hot: [1] },
          { code: "const square = x => x * x;", note: <>…needs no parentheses.</>, hot: [1] },
          {
            code: 'const greet = () => console.log("Hello");',
            note: <>No parameters: the empty parentheses are required.</>,
            hot: [1],
          },
        ]}
      />,
    ),
    lesson(
      "day-7-arrow-return",
      "Returning values",
      "Part 06 · Arrow functions",
      "Implicit return, and the object trap",
      <Lab
        tabs={[
          {
            id: "arrowLog",
            label: "logs, no return",
            hot: [1],
            note: <>console.log returns undefined, and so does this arrow.</>,
          },
          {
            id: "arrowBlock",
            label: "block body",
            hot: [1, 2, 3],
            note: <>With braces you need an explicit return.</>,
          },
          {
            id: "arrowObj",
            label: "return an object",
            hot: [2],
            note: <>Wrap the object literal in parentheses. Defaults work like in any function.</>,
          },
          {
            id: "arrowObjBad",
            label: "the trap",
            hot: [1],
            note: (
              <>
                Without parentheses the braces are a function body, and name: is a label. Nothing is
                returned.
              </>
            ),
          },
        ]}
      />,
    ),
    lesson(
      "day-7-arguments",
      "arguments",
      "Part 06 · Arrow functions",
      "Arrows have no arguments object",
      <Lab
        tabs={[
          {
            id: "argsRegular",
            label: "regular function",
            note: <>A regular function has its own arguments object.</>,
          },
          {
            id: "argsArrow",
            label: "arrow function",
            hot: [2],
            note: <>An arrow has none. Use rest parameters instead: (...args) =&gt; …</>,
          },
          {
            id: "argsNested",
            label: "nested",
            note: (
              <>
                The arrow borrows the arguments of the function around it (outer), not its own call
                (3, 4).
              </>
            ),
          },
        ]}
      />,
    ),
    lesson(
      "day-7-this-literal",
      "this in an object literal",
      "Part 06 · this",
      "An object literal is not a scope",
      <Lab
        tabs={[
          {
            id: "thisLiteral",
            label: "fullName",
            hot: [5],
            note: (
              <>
                While the literal is being built, <b>this</b> is the global object, not user. So it
                reads the global fname and lname: "omar ahmed".
              </>
            ),
          },
        ]}
      />,
    ),
    lesson(
      "day-7-this",
      "this: regular versus arrow",
      "Part 06 · this",
      "Who is this?",
      <ThisBoard />,
    ),
    lesson(
      "day-7-interval",
      "The setInterval problem",
      "Part 06 · this",
      "Four ways to keep this",
      <Lab
        tabs={[
          {
            id: "counterBug",
            label: "the bug",
            hot: [5],
            note: (
              <>
                this is the global object inside the timer function. It counts <b>window.counter</b>{" "}
                (11, 12, 13) and obj.counter stays 1.
              </>
            ),
          },
          {
            id: "counterBind",
            label: "bind(this)",
            hot: [8],
            note: <>bind makes a copy of the function with this fixed to obj.</>,
          },
          {
            id: "counterSelf",
            label: "self = this",
            hot: [4],
            note: <>Save this in a variable. Inner functions can still read it.</>,
          },
          {
            id: "counterArrow",
            label: "arrow",
            hot: [5],
            note: <>An arrow uses the this of startCounting. The shortest fix.</>,
          },
        ]}
      />,
    ),
    lesson(
      "day-7-arrow-rules",
      "When to use which",
      "Part 06 · Arrow functions",
      "Arrow for callbacks, regular for methods",
      <SimpleTable
        head={["Arrow function", "Regular function"]}
        rows={[
          ["short callbacks: map, filter, setTimeout", "methods that need this to be the object"],
          ["inside a method, to keep the method's this", "constructors (new) and generators"],
          ["no own this, no own arguments", "has its own this and arguments"],
          [
            <>
              user.greet: <code>() =&gt; this.fname</code> ✖
            </>,
            <>
              user.greet: <code>function () &#123; … &#125;</code> ✔
            </>,
          ],
        ]}
      />,
    ),
    check("day-7-check-arrow", "Part 06 · Check", "arrow"),

    /* ── Part 07 · ?? ── */
    part(
      "07",
      "day-7-part-nullish",
      "Nullish coalescing  ??",
      "A default for missing values that does not break on 0 or an empty string.",
    ),
    lesson(
      "day-7-nullish-bug",
      "The problem with ||",
      "Part 07 · ??",
      "|| thinks 0 is missing",
      <Lab
        tabs={[
          {
            id: "orDefault",
            label: "empty string",
            hot: [2, 3],
            note: <>|| replaced the empty string, ?? kept it.</>,
          },
          {
            id: "orZero",
            label: "a = a || 10",
            hot: [2],
            note: <>add(0) returns 10: a perfectly valid 0 was thrown away.</>,
          },
          {
            id: "nullishZero",
            label: "a = a ?? 10",
            hot: [2],
            note: (
              <>
                ?? only reacts to null and undefined: 0 survives, and a missing argument still gets
                10.
              </>
            ),
          },
        ]}
      />,
    ),
    lesson(
      "day-7-nullish-table",
      "?? versus ||",
      "Part 07 · ??",
      "Which values get replaced?",
      <NullishTable />,
    ),

    /* ── Part 08 · ?. ── */
    part(
      "08",
      "day-7-part-chain",
      "Optional chaining  ?.",
      "Read deep properties without crashing on the way.",
    ),
    lesson(
      "day-7-chain",
      "Optional chaining",
      "Part 08 · ?.",
      "Stop the chain when a link is missing",
      <ChainWalk />,
    ),
    lesson(
      "day-7-chain-lab",
      "Optional chaining in practice",
      "Part 08 · ?.",
      "Properties and method calls",
      <Lab
        tabs={[
          {
            id: "chainError",
            label: "without ?.",
            hot: [3],
            note: <>Reading city of undefined throws, and After never runs.</>,
          },
          {
            id: "chainMissing",
            label: "missing",
            hot: [2, 3],
            note: (
              <>
                A missing property gives undefined, and a missing method is not called:{" "}
                <b>greet?.()</b>.
              </>
            ),
          },
          {
            id: "chainOk",
            label: "present",
            hot: [8, 9],
            note: (
              <>
                When everything exists, ?. behaves like a normal dot (and greet?.() returns
                undefined).
              </>
            ),
          },
        ]}
      />,
    ),
    check("day-7-check-chain", "Part 07-08 · Check", "chain"),

    /* ── Part 09 · array API ── */
    part(
      "09",
      "day-7-part-array",
      "Array API",
      "filter, map, find, some, every, flat: loops written as one word.",
    ),
    lesson(
      "day-7-filter-impl",
      "filter",
      "Part 09 · Array API",
      "filter is a loop with a callback",
      <Lab
        tabs={[
          {
            id: "myFilter",
            label: "our own filter",
            hot: [4, 5],
            note: (
              <>
                The callback decides, for each element, whether it stays. The real <b>filter</b>{" "}
                does exactly this.
              </>
            ),
          },
          {
            id: "filterUsers",
            label: "array of objects",
            hot: [6],
            note: <>Destructuring the callback parameter reads isActive directly.</>,
          },
        ]}
      />,
    ),
    lesson(
      "day-7-array-a",
      "filter, map, forEach",
      "Part 09 · Array API",
      "Visit every element",
      <ArrayLab methods={["filter", "map", "forEach"]} />,
    ),
    lesson(
      "day-7-map-foreach",
      "map or forEach?",
      "Part 09 · Array API",
      "map transforms, forEach only runs code",
      <Lab
        tabs={[
          {
            id: "forEach",
            label: "forEach",
            hot: [2, 5],
            note: <>forEach prints each number and returns undefined.</>,
          },
          {
            id: "mapPure",
            label: "map",
            hot: [2],
            note: <>map returns a new array and leaves the original alone.</>,
          },
          {
            id: "mapEmp",
            label: "map that mutates",
            hot: [6],
            note: (
              <>
                Changing emp inside map edits the original objects: result[0] is employees[0].
                Return a new object instead.
              </>
            ),
          },
        ]}
      />,
    ),
    lesson(
      "day-7-array-b",
      "find, findIndex, some, every",
      "Part 09 · Array API",
      "Stop as soon as the answer is known",
      <ArrayLab methods={["find", "findIndex", "some", "every"]} />,
    ),
    lesson(
      "day-7-find-lab",
      "find and findIndex",
      "Part 09 · Array API",
      "An element, or an index",
      <Lab
        tabs={[
          {
            id: "findIdx",
            label: "find / findIndex",
            hot: [2, 3, 4, 5],
            note: (
              <>
                Found at index 2 (the value 6). When nothing matches, find gives undefined and
                findIndex gives -1.
              </>
            ),
          },
          {
            id: "everySome",
            label: "every / some",
            hot: [2, 3],
            note: (
              <>
                No element is above 0: every fails at the first one, and some never finds a match.
              </>
            ),
          },
        ]}
      />,
    ),
    lesson("day-7-flat", "flat", "Part 09 · Array API", "Unwrap nested arrays", <FlatLab />),
    lesson(
      "day-7-self-study",
      "Self study",
      "Part 09 · Array API",
      "reduce and flatMap",
      <Lab
        tabs={[
          {
            id: "reduceSum",
            label: "reduce",
            hot: [2],
            note: (
              <>
                reduce folds the array into one value: the accumulator starts at 0 and each element
                is added.
              </>
            ),
          },
          {
            id: "flatMapEx",
            label: "flatMap",
            hot: [2, 3],
            note: <>flatMap is map followed by flat(1).</>,
          },
        ]}
      />,
    ),
    check("day-7-check-array", "Part 09 · Check", "array"),

    /* ── Wrap up ── */
    lesson(
      "day-7-recap",
      "Day 7 in one table",
      "Recap",
      "The same jobs, shorter and safer",
      <Upgrade
        rows={[
          { old: "var total = 0;", now: "const total = 0;", why: "block scope, no redeclaration" },
          { old: "arr.slice()", now: "[...arr]", why: "copy, join, insert" },
          {
            old: "function f() { arguments }",
            now: "(...args) => …",
            why: "a real array of arguments",
          },
          { old: "const a = arr[0];", now: "const [a] = arr;", why: "unpack in one line" },
          { old: '"Hi " + name + "!"', now: "`Hi ${name}!`", why: "values and lines inside text" },
          {
            old: "function (x) { return x * x; }",
            now: "(x) => x * x",
            why: "short, keeps outer this",
          },
          { old: "a || 10", now: "a ?? 10", why: "keeps 0, '' and false" },
          { old: "a && a.b && a.b.c", now: "a?.b?.c", why: "no crash on missing links" },
          { old: "for + if + push", now: "arr.filter(…)", why: "say what, not how" },
        ]}
      />,
    ),
    slide("day-7-final", "Final check", (p) => (
      <Lesson {...p} kicker="Day 7 · Final check" title="Eight predictions to finish">
        <div className="d4-quizwrap d7">
          <Quiz items={QUIZZES["final"] ?? []} />
        </div>
      </Lesson>
    )),
    slide("day-7-closing", "See you in the classroom", (p) => (
      <SlideLayout {...p} theme="ink" kicker="Day 07 · Closing">
        <div className="closing-content">
          <div className="slide-kicker">End of Day 07</div>
          <h2 className="slide-title-lg">
            Questions?
            <br />
            <span className="text-primary">Time to write modern JavaScript.</span>
          </h2>
          <p className="slide-body-lg">
            Self study: reduce and flatMap. Next up: ES6 continues on Day 8.
          </p>
        </div>
      </SlideLayout>
    )),
  ],
};
