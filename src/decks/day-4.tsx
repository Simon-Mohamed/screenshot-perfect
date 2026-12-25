import { CoverSlide, ClosingSlide } from "../presentation/FoundationSlides";
import { Lesson } from "../presentation/lesson-kit";
import { slide } from "../presentation/lesson-helpers";
import type { Deck } from "../presentation/types";
import { Walk } from "./day-2-walk";

type Box = [title: string, ...rows: string[]];
/** line, narration, boxes listed top of stack (or innermost scope) first */
type Step = [line: number, note: string, ...boxes: Box[]];

const view = (boxes: Box[]) => (
  <div style={{ display: "grid", gap: 10, fontSize: 20 }}>
    {boxes.map(([title, ...rows], i) => (
      <div key={title} style={{ border: "2px solid currentColor", borderRadius: 8, padding: "8px 14px", opacity: i ? 0.65 : 1 }}>
        <b>{title}</b>
        {rows.map((r) => (
          <div key={r} style={{ fontFamily: "monospace" }}>{r}</div>
        ))}
      </div>
    ))}
  </div>
);

export const examples = {
  pipeline: {
    title: "From source code to running program",
    code: `var course = "JS";
console.log(course);`,
    output: ["JS"],
    steps: [
      [1, "Parsing: the source is split into tokens.", ["Tokens", "var  course  =  \"JS\"  ;"]],
      [1, "Parsing: tokens become a tree. A syntax error stops everything here, before any line runs.", ["AST", "VariableDeclaration (var)", "└ id: course", "└ init: \"JS\""]],
      [1, "Compilation: the tree is turned into bytecode, just in time.", ["Bytecode", "conceptual, engine specific"]],
      [2, "Execution: the program runs.", ["Console", "JS"]],
      [2, "Optimization: code that runs often (hot) can be recompiled into faster machine code.", ["Optimizer", "watches hot functions"]],
    ] as Step[],
  },
  stack: {
    title: "Execution contexts and the call stack",
    code: `var firstFunc = function () {
  var a = 1;
  var b = second();
  a = a + b;
  return a;
};
function second() {
  var c = 2;
  return c;
}
var result = firstFunc();
console.log(result);`,
    output: ["3"],
    steps: [
      [1, "Creation phase: the global context registers names before running anything.", ["Global", "firstFunc: undefined", "second: function", "result: undefined"]],
      [11, "firstFunc is assigned by now. Calling it creates a new context on top.", ["firstFunc()", "a: undefined", "b: undefined"], ["Global", "result: undefined"]],
      [3, "a is 1. Calling second() pauses firstFunc.", ["second()", "c: undefined"], ["firstFunc()", "a: 1", "b: undefined"], ["Global", "result: undefined"]],
      [9, "second returns 2 and its context is popped.", ["second()", "c: 2  → return"], ["firstFunc()", "a: 1", "b: undefined"], ["Global", "result: undefined"]],
      [4, "Back in firstFunc exactly where it paused.", ["firstFunc()", "a: 3", "b: 2"], ["Global", "result: undefined"]],
      [12, "firstFunc returned and was popped. Only Global remains.", ["Global", "result: 3"]],
    ] as Step[],
  },
  hoisting: {
    title: "Hoisting and the temporal dead zone",
    code: `console.log(city);
greet();
console.log(age);
var city = "Menoufia";
let age = 21;
function greet() {
  console.log("hi");
}`,
    output: ["undefined", "hi", "ReferenceError"],
    steps: [
      [1, "Creation phase: like a seating plan made before guests arrive, every name gets a place.", ["Global", "city: undefined", "age: <uninitialized>", "greet: function"]],
      [1, "var was initialized with undefined, so this logs undefined.", ["Console", "undefined"]],
      [2, "A function declaration is ready in full.", ["Console", "undefined", "hi"]],
      [3, "age exists but is in its temporal dead zone: ReferenceError. Lines 4 and 5 never run.", ["Console", "undefined", "hi", "ReferenceError: Cannot access 'age' before initialization"]],
    ] as Step[],
  },
  scope: {
    title: "The scope chain follows where code is written",
    code: `const myName = "ali";
function first() {
  const age = 30;
  if (age >= 30) {
    const salary = 10000;
    var gender = "male";
  }
  function second() {
    let job = "Developer";
    console.log(myName, age, job, gender);
    console.log(salary);
  }
  second();
}
first();`,
    output: ["ali 30 Developer male", "ReferenceError"],
    steps: [
      [10, "Each name is searched from the inside out.", ["second scope", "job"], ["first scope", "age, gender, second"], ["Global scope", "myName, first"]],
      [6, "var ignores the if block: gender belongs to first().", ["first scope", "age, gender, second"], ["Global scope", "myName, first"]],
      [11, "salary stayed inside the if block, which is not on second's chain: ReferenceError.", ["second scope", "salary? no"], ["first scope", "salary? no"], ["Global scope", "salary? no"]],
    ] as Step[],
  },
  closure: {
    title: "Closures: the function keeps its backpack",
    code: `function booking() {
  var counter = 0;
  return function () {
    console.log(counter++);
  };
}
var result = booking();
result();
result();
result();`,
    output: ["0", "1", "2"],
    steps: [
      [7, "booking() runs and gets its own counter.", ["booking()", "counter: 0"], ["Global", "result: undefined"]],
      [3, "It returns a function that was created next to counter.", ["booking()", "return function"], ["Global", "result: undefined"]],
      [8, "booking is off the stack, but result still reaches counter.", ["Global", "result: function"], ["Kept alive (closure)", "counter: 0"]],
      [4, "First call logs 0, then adds 1.", ["result()", "logs 0"], ["Kept alive (closure)", "counter: 1"]],
      [4, "Second call uses the same counter: logs 1.", ["result()", "logs 1"], ["Kept alive (closure)", "counter: 2"]],
      [4, "Third call logs 2.", ["result()", "logs 2"], ["Kept alive (closure)", "counter: 3"]],
    ] as Step[],
  },
};

export const day4Deck: Deck = {
  day: 4,
  title: "JavaScript · Day 4",
  slides: [
    { id: "day-4-welcome", title: "JavaScript · Day 4", component: CoverSlide },
    ...Object.entries(examples).map(([key, e]) =>
      slide(`day-4-${key}`, e.title, (p) => (
        <Lesson {...p} kicker="Behind the scenes" title={e.title}>
          <Walk code={e.code} frames={e.steps.map(([line, note, ...boxes]) => ({ line, note, view: view(boxes) }))} />
        </Lesson>
      )),
    ),
    { id: "day-4-closing", title: "See you in the classroom", component: ClosingSlide },
  ],
};
