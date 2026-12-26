/**
 * Day 5 deck (JavaScript engine). Every sample is really run by `src/test/day-4.test.ts` (classic script,
 * like a browser) and every displayed output and walkthrough frame is checked against that run.
 */

export interface Sample {
  code: string;
  /** What the console shows; an uncaught error counts as the last line. */
  out: string[];
  /** The page contains a <button> (default: no button, querySelector returns null). */
  button?: boolean;
}

export const S: Record<string, Sample> = {
  parseError: {
    code: `console.log("Line 1");
var x = ;
console.log("Line 2");`,
    out: ["SyntaxError: Unexpected token ';'"],
  },
  runtimeError: {
    code: `console.log("Line 1");
var btn = document.querySelector("button");
console.log(btn);
btn.addEventListener("click", function () {
  console.log("Clicked");
});
console.log("Line 2");`,
    out: [
      "Line 1",
      "null",
      "TypeError: Cannot read properties of null (reading 'addEventListener')",
    ],
  },
  execDemo: {
    code: `var a = 2;
var b = a + 3;
console.log(b);`,
    out: ["5"],
  },
  anatomy: {
    code: `var year = 2026;
var user = { name: "Mona", age: 21 };
function show() {
  console.log(user.name);
}
show();`,
    out: ["Mona"],
  },
  phaseDemo: {
    code: `var a = 1;
let b = 2;
function f() {}
console.log(a + b);`,
    out: ["3"],
  },
  ec1: {
    code: `var firstName = "Mona";
var firstFunction = function () {
  console.log("First Function");
};
function second() {
  console.log("Second Function");
}
var result = firstFunction;`,
    out: [],
  },
  ec2: {
    code: `var firstName = "Mona";
var firstFunction = function () {
  var msg = "First Function";
  console.log(msg);
};
function second() {
  console.log("Second Function");
}
firstFunction();
second();`,
    out: ["First Function", "Second Function"],
  },
  order: {
    code: `function a() {
  console.log("a starts");
  b();
  console.log("a ends");
}
function b() {
  console.log("b runs");
}
a();`,
    out: ["a starts", "b runs", "a ends"],
  },
  runtimeAsync: {
    code: `var firstName = "Mona";
function second() {
  console.log("Second Function");
}
var btn = document.querySelector("button");
btn.addEventListener("click", function () {
  second();
});
setTimeout(function () {
  console.log("Timer finished");
}, 2000);
console.log(firstName);`,
    out: ["Mona", "Timer finished", "Second Function"],
    button: true,
  },
  order2: {
    code: `console.log("A");
setTimeout(function () {
  console.log("B");
}, 0);
console.log("C");`,
    out: ["A", "C", "B"],
  },
  inside: {
    code: `var x = 10;
function test() {
  var y = 5;
  console.log(x + y);
}
test();`,
    out: ["15"],
  },
  thisLost: {
    code: `var x = 10;
function test() {
  console.log(this.x);
}
test();`,
    out: ["10"],
  },
  thisLostStrict: {
    code: `"use strict";
var x = 10;
function test() {
  console.log(this);
  console.log(this.x);
}
test();`,
    out: ["undefined", "TypeError: Cannot read properties of undefined (reading 'x')"],
  },
  scopeGlobal: {
    code: `var site = "ITI";
function show() {
  console.log(site);
}
show();`,
    out: ["ITI"],
  },
  scopeFunction: {
    code: `function calc() {
  var total = 42;
  console.log(total);
}
calc();
console.log(total);`,
    out: ["42", "ReferenceError: total is not defined"],
  },
  scopeBlock: {
    code: `if (true) {
  let a = 1;
  var b = 2;
}
console.log(b);
console.log(a);`,
    out: ["2", "ReferenceError: a is not defined"],
  },
  scope: {
    code: `const myName = "Mona";
function firstName() {
  const age = 30;
  if (age >= 30) {
    const salary = 1000;
    var gender = "Male";
  }
  function second() {
    let job = "Developer";
    console.log(myName);
    console.log(age);
    console.log(job);
    console.log(salary);
  }
  second();
}
firstName();`,
    out: ["Mona", "30", "Developer", "ReferenceError: salary is not defined"],
  },
  chain: {
    code: `var a = "Jonas";
first();
function first() {
  var b = "Hello!";
  second();
  function second() {
    var c = "Hi!";
    third();
  }
}
function third() {
  var d = "Hey!";
  console.log(d + c + b + a);
}`,
    out: ["ReferenceError: c is not defined"],
  },
  shadow: {
    code: `var x = 10;
function test() {
  var x = 5;
  console.log(x);
}
test();
console.log(x);`,
    out: ["5", "10"],
  },
  hoistVar: {
    code: `console.log(x);
var x = 10;
console.log(x);`,
    out: ["undefined", "10"],
  },
  tdz: {
    code: `console.log(x);
let x = 5;
console.log(x);`,
    out: ["ReferenceError: Cannot access 'x' before initialization"],
  },
  tdzConst: {
    code: `console.log(x);
const x = 5;
console.log(x);`,
    out: ["ReferenceError: Cannot access 'x' before initialization"],
  },
  fnDecl: {
    code: `test();
function test() {
  console.log("hello");
}`,
    out: ["hello"],
  },
  fnVar: {
    code: `test();
var test = function () {
  console.log("hello");
};`,
    out: ["TypeError: test is not a function"],
  },
  fnLet: {
    code: `test();
let test = function () {
  console.log("hello");
};`,
    out: ["ReferenceError: Cannot access 'test' before initialization"],
  },
  hoistMix: {
    code: `console.log(city);
greet();
console.log(age);
var city = "Menoufia";
let age = 21;
function greet() {
  console.log("hi");
}`,
    out: ["undefined", "hi", "ReferenceError: Cannot access 'age' before initialization"],
  },
  closure: {
    code: `function booking() {
  var counter = 0;
  return function () {
    console.log(++counter);
  };
}
var result = booking();
result();
result();
result();`,
    out: ["1", "2", "3"],
  },
  closureTwo: {
    code: `function booking() {
  var counter = 0;
  return function () {
    console.log(++counter);
  };
}
var a = booking();
var b = booking();
a();
a();
b();`,
    out: ["1", "2", "1"],
  },
  closureBank: {
    code: `function createAccount() {
  var balance = 100;
  return function deposit(n) {
    balance = balance + n;
    return balance;
  };
}
var mine = createAccount();
console.log(mine(50));
console.log(mine(25));
console.log(balance);`,
    out: ["150", "175", "ReferenceError: balance is not defined"],
  },
  blockVar: {
    code: `if (true) {
  var x = 10;
}
console.log(x);`,
    out: ["10"],
  },
  blockLet: {
    code: `if (true) {
  let x = 10;
}
console.log(x);`,
    out: ["ReferenceError: x is not defined"],
  },
};

/* ───────── tokens and AST of  var AST = "is Tree";  (checked against acorn in the tests) ───────── */

export const AST_SRC = 'var AST = "is Tree";';
export const AST_TOKENS = [
  { text: "var", kind: "Keyword" },
  { text: "AST", kind: "Identifier" },
  { text: "=", kind: "Equal" },
  { text: '"is Tree"', kind: "String" },
  { text: ";", kind: "Semicolon" },
] as const;

/** Tree nodes in the order the builder reveals them, with the tokens that each one comes from. */
export const AST_NODES = [
  {
    id: "prog",
    label: "Program",
    sub: "the whole file",
    x: 220,
    y: 10,
    parent: null,
    tokens: [0, 1, 2, 3, 4],
    tone: "grey",
  },
  {
    id: "decl",
    label: "VariableDeclaration",
    sub: 'kind: "var"',
    x: 220,
    y: 100,
    parent: "prog",
    tokens: [0, 4],
    tone: "red",
  },
  {
    id: "dr",
    label: "VariableDeclarator",
    sub: "one name = one value",
    x: 220,
    y: 190,
    parent: "decl",
    tokens: [2],
    tone: "blue",
  },
  {
    id: "id",
    label: "Identifier",
    sub: 'name: "AST"',
    x: 20,
    y: 285,
    parent: "dr",
    tokens: [1],
    tone: "green",
  },
  {
    id: "lit",
    label: "Literal",
    sub: 'value: "is Tree"',
    x: 420,
    y: 285,
    parent: "dr",
    tokens: [3],
    tone: "amber",
  },
] as const;

export const AST_TREE = {
  type: "Program",
  body: [
    {
      type: "VariableDeclaration",
      kind: "var",
      declarations: [
        {
          type: "VariableDeclarator",
          id: { type: "Identifier", name: "AST" },
          init: { type: "Literal", value: "is Tree" },
        },
      ],
    },
  ],
};

/* ───────── the call-stack machine: frames ───────── */

export type St = "undef" | "tdz" | "fn" | "ref" | "hit";
export interface V {
  n: string;
  v: string;
  st?: St;
}
export interface EC {
  name: string;
  kind: "global" | "fn";
  vars: V[];
  /** Which phase this context is in right now. */
  ph?: "creation" | "execution" | undefined;
  this?: string;
  outer?: string;
}
export interface HeapItem {
  id: string;
  title: string;
  rows?: string[];
  kind?: "fn" | "obj" | "closure" | "env";
  hl?: boolean;
}
export interface MFrame {
  line: number;
  note: string;
  /** Top of the stack first. */
  stack: EC[];
  heap?: HeapItem[];
  out?: string[];
  /** Lines being scanned by the creation phase. */
  hot?: number[];
  banner?: string;
  chain?: string[];
}

type VS = [string, string, St?];
const vars = (v: VS[]): V[] => v.map(([n, val, st]) => (st ? { n, v: val, st } : { n, v: val }));
const U = (n: string): VS => [n, "undefined", "undef"];
const T = (n: string): VS => [n, "‹uninitialized›", "tdz"];
const Fn = (n: string): VS => [n, `ƒ ${n}`, "fn"];

const G = (ph: EC["ph"], v: VS[], extra: Partial<EC> = {}): EC => ({
  name: "Global",
  kind: "global",
  ph,
  vars: vars(v),
  this: "window",
  outer: "null",
  ...extra,
});
const F = (name: string, ph: EC["ph"], v: VS[], extra: Partial<EC> = {}): EC => ({
  name,
  kind: "fn",
  ph,
  vars: vars(v),
  this: "window",
  outer: "→ Global",
  ...extra,
});
const fr = (
  line: number,
  note: string,
  stack: EC[],
  extra: Partial<Pick<MFrame, "heap" | "out" | "hot" | "banner" | "chain">> = {},
): MFrame => ({ line, note, stack, ...extra });

const CREATE_DONE = "Creation phase complete  →  Execution phase starts";

export const W: Record<string, MFrame[]> = {
  anatomy: [
    fr(1, "A primitive (a number) is stored right inside its variable's slot on the call stack.", [
      G(undefined, [["year", "2026"]]),
    ]),
    fr(
      2,
      "An object does not fit in a slot. It is allocated in the heap, and the variable only keeps its address.",
      [
        G(undefined, [
          ["year", "2026"],
          ["user", "→ #1", "ref"],
        ]),
      ],
      { heap: [{ id: "1", title: "#1 object", kind: "obj", rows: ['name: "Mona"', "age: 21"] }] },
    ),
    fr(
      3,
      "A function is an object too. Its code lives in the heap; show holds a reference to it.",
      [
        G(undefined, [
          ["year", "2026"],
          ["user", "→ #1", "ref"],
          ["show", "→ #2", "ref"],
        ]),
      ],
      {
        heap: [
          { id: "1", title: "#1 object", kind: "obj", rows: ['name: "Mona"', "age: 21"] },
          { id: "2", title: "#2 ƒ show", kind: "fn", rows: ["function code"] },
        ],
      },
    ),
    fr(
      6,
      "Calling show() pushes a new frame on the call stack. The stack tracks where execution is.",
      [
        { name: "show()", kind: "fn", vars: [] },
        G(undefined, [
          ["year", "2026"],
          ["user", "→ #1", "ref"],
          ["show", "→ #2", "ref"],
        ]),
      ],
      {
        heap: [
          { id: "1", title: "#1 object", kind: "obj", rows: ['name: "Mona"', "age: 21"] },
          { id: "2", title: "#2 ƒ show", kind: "fn", rows: ["function code"] },
        ],
      },
    ),
    fr(
      4,
      "user.name: follow the address from the stack into the heap and read name.",
      [
        { name: "show()", kind: "fn", vars: [] },
        G(undefined, [
          ["year", "2026"],
          ["user", "→ #1", "ref"],
          ["show", "→ #2", "ref"],
        ]),
      ],
      {
        heap: [
          { id: "1", title: "#1 object", kind: "obj", rows: ['name: "Mona"', "age: 21"], hl: true },
          { id: "2", title: "#2 ƒ show", kind: "fn", rows: ["function code"] },
        ],
        out: ["Mona"],
      },
    ),
    fr(
      6,
      "show() finished, so its frame is popped. The object stays in the heap while something still points to it.",
      [
        G(undefined, [
          ["year", "2026"],
          ["user", "→ #1", "ref"],
          ["show", "→ #2", "ref"],
        ]),
      ],
      {
        heap: [
          { id: "1", title: "#1 object", kind: "obj", rows: ['name: "Mona"', "age: 21"] },
          { id: "2", title: "#2 ƒ show", kind: "fn", rows: ["function code"] },
        ],
        out: ["Mona"],
      },
    ),
  ],

  phaseDemo: [
    fr(
      1,
      "Before a single line runs, the engine creates the Global Execution Context and scans the top-level code.",
      [G("creation", [])],
      { hot: [1, 2, 3] },
    ),
    fr(
      1,
      "var a: a binding is created right now and initialized with undefined.",
      [G("creation", [U("a")])],
      { hot: [1] },
    ),
    fr(
      2,
      "let b: the binding is created too, but stays uninitialized. Touching it now would throw (temporal dead zone).",
      [G("creation", [U("a"), T("b")])],
      { hot: [2] },
    ),
    fr(
      3,
      "function f: the whole function is stored and ready, before any line runs.",
      [G("creation", [U("a"), T("b"), Fn("f")])],
      { hot: [3] },
    ),
    fr(
      1,
      "The context also binds this and the outer scope reference. The creation phase is over; nothing has run yet.",
      [G("creation", [U("a"), T("b"), Fn("f")])],
      { banner: CREATE_DONE },
    ),
    fr(1, "Execution phase, line 1: the existing binding a receives its value.", [
      G("execution", [["a", "1"], T("b"), Fn("f")]),
    ]),
    fr(2, "Line 2: b leaves the dead zone and receives 2.", [
      G("execution", [["a", "1"], ["b", "2"], Fn("f")]),
    ]),
    fr(3, "Line 3: nothing to do, f was fully created earlier.", [
      G("execution", [["a", "1"], ["b", "2"], Fn("f")]),
    ]),
    fr(
      4,
      "Line 4: 1 + 2 is evaluated and printed.",
      [G("execution", [["a", "1"], ["b", "2"], Fn("f")])],
      { out: ["3"] },
    ),
  ],

  ec1: [
    fr(
      1,
      "Global creation phase: the engine scans the top-level code looking for declarations.",
      [G("creation", [])],
      { hot: [1, 2, 5, 8] },
    ),
    fr(1, "var firstName gets a binding with undefined.", [G("creation", [U("firstName")])], {
      hot: [1],
    }),
    fr(
      2,
      "firstFunction is a var, so only the name is created now. The function itself does not exist yet (it is an expression).",
      [G("creation", [U("firstName"), U("firstFunction")])],
      { hot: [2] },
    ),
    fr(
      5,
      "second is a function declaration, so the whole function is available immediately.",
      [G("creation", [U("firstName"), U("firstFunction"), Fn("second")])],
      { hot: [5] },
    ),
    fr(
      8,
      "var result: another binding with undefined.",
      [G("creation", [U("firstName"), U("firstFunction"), Fn("second"), U("result")])],
      { hot: [8] },
    ),
    fr(
      1,
      "this and the outer reference are bound. Creation is finished.",
      [G("creation", [U("firstName"), U("firstFunction"), Fn("second"), U("result")])],
      { banner: CREATE_DONE },
    ),
    fr(1, "Execution: firstName is assigned.", [
      G("execution", [["firstName", '"Mona"'], U("firstFunction"), Fn("second"), U("result")]),
    ]),
    fr(
      2,
      "The function expression is evaluated and stored in firstFunction. It is created, not called.",
      [
        G("execution", [
          ["firstName", '"Mona"'],
          ["firstFunction", "ƒ firstFunction", "fn"],
          Fn("second"),
          U("result"),
        ]),
      ],
    ),
    fr(
      8,
      "firstFunction has no parentheses: result just receives a reference to the same function. Nothing is invoked, so nothing is printed.",
      [
        G("execution", [
          ["firstName", '"Mona"'],
          ["firstFunction", "ƒ firstFunction", "fn"],
          Fn("second"),
          ["result", "ƒ firstFunction", "fn"],
        ]),
      ],
    ),
  ],

  ec2: [
    fr(1, "Global creation phase: names are registered before running.", [G("creation", [])], {
      hot: [1, 2, 6],
    }),
    fr(
      6,
      "firstName and firstFunction start as undefined, second is a complete function.",
      [G("creation", [U("firstName"), U("firstFunction"), Fn("second")])],
      { hot: [1, 2, 6], banner: CREATE_DONE },
    ),
    fr(1, "Execution: firstName = Mona.", [
      G("execution", [["firstName", '"Mona"'], U("firstFunction"), Fn("second")]),
    ]),
    fr(2, "The function expression is created and stored in firstFunction.", [
      G("execution", [
        ["firstName", '"Mona"'],
        ["firstFunction", "ƒ firstFunction", "fn"],
        Fn("second"),
      ]),
    ]),
    fr(
      9,
      "firstFunction() has parentheses: it is INVOKED. A new Function Execution Context starts its own creation phase on top of the stack.",
      [
        F("firstFunction()", "creation", [U("msg")]),
        G("execution", [
          ["firstName", '"Mona"'],
          ["firstFunction", "ƒ firstFunction", "fn"],
          Fn("second"),
        ]),
      ],
      { hot: [3] },
    ),
    fr(
      9,
      "Its creation phase is done: msg exists, this and the outer reference are set. The function context now enters its execution phase.",
      [
        F("firstFunction()", "creation", [U("msg")]),
        G("execution", [
          ["firstName", '"Mona"'],
          ["firstFunction", "ƒ firstFunction", "fn"],
          Fn("second"),
        ]),
      ],
      { banner: CREATE_DONE },
    ),
    fr(3, "Execution inside the function: msg is assigned.", [
      F("firstFunction()", "execution", [["msg", '"First Function"']]),
      G("execution", [
        ["firstName", '"Mona"'],
        ["firstFunction", "ƒ firstFunction", "fn"],
        Fn("second"),
      ]),
    ]),
    fr(
      4,
      "msg is printed.",
      [
        F("firstFunction()", "execution", [["msg", '"First Function"']]),
        G("execution", [
          ["firstName", '"Mona"'],
          ["firstFunction", "ƒ firstFunction", "fn"],
          Fn("second"),
        ]),
      ],
      { out: ["First Function"] },
    ),
    fr(
      10,
      "The function ended: its context is popped and the Global context continues at the next line. second() creates a new context.",
      [
        F("second()", "creation", []),
        G("execution", [
          ["firstName", '"Mona"'],
          ["firstFunction", "ƒ firstFunction", "fn"],
          Fn("second"),
        ]),
      ],
      { out: ["First Function"], banner: CREATE_DONE },
    ),
    fr(
      7,
      "Execution inside second().",
      [
        F("second()", "execution", []),
        G("execution", [
          ["firstName", '"Mona"'],
          ["firstFunction", "ƒ firstFunction", "fn"],
          Fn("second"),
        ]),
      ],
      { out: ["First Function", "Second Function"] },
    ),
    fr(
      10,
      "second() returned and was popped. Only the Global context is left.",
      [
        G("execution", [
          ["firstName", '"Mona"'],
          ["firstFunction", "ƒ firstFunction", "fn"],
          Fn("second"),
        ]),
      ],
      { out: ["First Function", "Second Function"] },
    ),
  ],

  inside: [
    fr(
      1,
      "Global context: its variable environment holds x and test. this is window. There is no outer scope.",
      [G("execution", [["x", "10"], Fn("test")])],
    ),
    fr(
      6,
      "test() creates its own context with three parts: its variable environment, this, and a reference to the OUTER environment (where test was written).",
      [F("test()", "creation", [U("y")]), G("execution", [["x", "10"], Fn("test")])],
      { chain: ["test()", "Global"] },
    ),
    fr(
      3,
      "y receives 5 in test's own variable environment.",
      [F("test()", "execution", [["y", "5"]]), G("execution", [["x", "10"], Fn("test")])],
      { chain: ["test()", "Global"] },
    ),
    fr(
      4,
      "x + y: y is found right here. x is not in test(), so JavaScript follows the outer reference into Global and finds it.",
      [
        F("test()", "execution", [["y", "5", "hit"]]),
        G("execution", [["x", "10", "hit"], Fn("test")]),
      ],
      { chain: ["test()", "Global"] },
    ),
    fr(
      4,
      "10 + 5 = 15.",
      [F("test()", "execution", [["y", "5"]]), G("execution", [["x", "10"], Fn("test")])],
      { chain: ["test()", "Global"], out: ["15"] },
    ),
  ],

  thisLost: [
    fr(1, "Global context: this is the global object (window).", [
      G("execution", [["x", "10"], Fn("test")]),
    ]),
    fr(
      5,
      "A plain call, not called on any object. In sloppy mode the function's this falls back to the global object.",
      [F("test()", "execution", [], { this: "window" }), G("execution", [["x", "10"], Fn("test")])],
    ),
    fr(
      3,
      "this.x is window.x, and a top-level var is a property of window: 10.",
      [
        F("test()", "execution", [], { this: "window" }),
        G("execution", [["x", "10", "hit"], Fn("test")]),
      ],
      { out: ["10"] },
    ),
  ],

  thisLostStrict: [
    fr(2, "Global context in a classic script: this is window.", [
      G("execution", [["x", "10"], Fn("test")]),
    ]),
    fr(
      7,
      "Plain call again, but strict mode removes the fallback: this inside test() is undefined.",
      [
        F("test()", "execution", [], { this: "undefined" }),
        G("execution", [["x", "10"], Fn("test")]),
      ],
    ),
    fr(
      4,
      "console.log(this) prints undefined.",
      [
        F("test()", "execution", [], { this: "undefined" }),
        G("execution", [["x", "10"], Fn("test")]),
      ],
      { out: ["undefined"] },
    ),
    fr(
      5,
      "this.x reads a property of undefined: a runtime TypeError.",
      [
        F("test()", "execution", [], { this: "undefined" }),
        G("execution", [["x", "10"], Fn("test")]),
      ],
      { out: ["undefined", "TypeError: Cannot read properties of undefined (reading 'x')"] },
    ),
  ],

  hoistMix: [
    fr(
      1,
      "Creation phase scans for declarations: city (var), age (let) and greet (function).",
      [G("creation", [])],
      { hot: [4, 5, 6] },
    ),
    fr(4, "var city: binding created with undefined.", [G("creation", [U("city")])], { hot: [4] }),
    fr(
      5,
      "let age: binding created but uninitialized (dead zone).",
      [G("creation", [U("city"), T("age")])],
      { hot: [5] },
    ),
    fr(
      6,
      "function greet: stored completely.",
      [G("creation", [U("city"), T("age"), Fn("greet")])],
      { hot: [6] },
    ),
    fr(
      1,
      "Creation is over. Everything below is a consequence of this table.",
      [G("creation", [U("city"), T("age"), Fn("greet")])],
      { banner: CREATE_DONE },
    ),
    fr(
      1,
      "console.log(city): the binding exists with undefined, so no error.",
      [G("execution", [U("city"), T("age"), Fn("greet")])],
      { out: ["undefined"] },
    ),
    fr(
      2,
      "greet(): the function was created in full, so calling it early works.",
      [F("greet()", "execution", []), G("execution", [U("city"), T("age"), Fn("greet")])],
      { out: ["undefined"] },
    ),
    fr(
      7,
      "It prints hi and is popped.",
      [F("greet()", "execution", []), G("execution", [U("city"), T("age"), Fn("greet")])],
      { out: ["undefined", "hi"] },
    ),
    fr(
      3,
      "age is still uninitialized: reading it throws, and the program stops.",
      [G("execution", [U("city"), T("age"), Fn("greet")])],
      { out: ["undefined", "hi", "ReferenceError: Cannot access 'age' before initialization"] },
    ),
  ],

  hoistVar: [
    fr(
      1,
      "Creation: x is a var, so it gets a binding set to undefined.",
      [G("creation", [U("x")])],
      { hot: [2] },
    ),
    fr(1, "Creation done.", [G("creation", [U("x")])], { banner: CREATE_DONE }),
    fr(1, "Reading x early finds undefined: no error.", [G("execution", [U("x")])], {
      out: ["undefined"],
    }),
    fr(2, "Only now does the assignment run.", [G("execution", [["x", "10"]])], {
      out: ["undefined"],
    }),
    fr(3, "x is 10.", [G("execution", [["x", "10"]])], { out: ["undefined", "10"] }),
  ],
  tdz: [
    fr(
      1,
      "Creation: let x gets a binding but no value. It is in the temporal dead zone.",
      [G("creation", [T("x")])],
      { hot: [2] },
    ),
    fr(1, "Creation done.", [G("creation", [T("x")])], { banner: CREATE_DONE }),
    fr(
      1,
      "Reading it during the dead zone throws. The program stops here.",
      [G("execution", [T("x")])],
      {
        out: ["ReferenceError: Cannot access 'x' before initialization"],
      },
    ),
  ],
  tdzConst: [
    fr(1, "Creation: const x also gets an uninitialized binding.", [G("creation", [T("x")])], {
      hot: [2],
    }),
    fr(1, "Creation done.", [G("creation", [T("x")])], { banner: CREATE_DONE }),
    fr(
      1,
      "Same behavior as let: the dead zone lasts until the declaration line runs.",
      [G("execution", [T("x")])],
      {
        out: ["ReferenceError: Cannot access 'x' before initialization"],
      },
    ),
  ],
  fnDecl: [
    fr(2, "Creation: a function declaration is stored completely.", [G("creation", [Fn("test")])], {
      hot: [2, 3, 4],
    }),
    fr(1, "Creation done.", [G("creation", [Fn("test")])], { banner: CREATE_DONE }),
    fr(1, "test() is called before its line: a context is created for the call.", [
      F("test()", "execution", []),
      G("execution", [Fn("test")]),
    ]),
    fr(
      3,
      "It works and prints hello.",
      [F("test()", "execution", []), G("execution", [Fn("test")])],
      { out: ["hello"] },
    ),
  ],
  fnVar: [
    fr(
      2,
      "Creation: only the var name is hoisted, as undefined. The function expression does not exist yet.",
      [G("creation", [U("test")])],
      { hot: [2] },
    ),
    fr(1, "Creation done.", [G("creation", [U("test")])], { banner: CREATE_DONE }),
    fr(1, "test() tries to call undefined: TypeError.", [G("execution", [U("test")])], {
      out: ["TypeError: test is not a function"],
    }),
  ],
  fnLet: [
    fr(2, "Creation: let test is uninitialized.", [G("creation", [T("test")])], { hot: [2] }),
    fr(1, "Creation done.", [G("creation", [T("test")])], { banner: CREATE_DONE }),
    fr(1, "Even reading the name throws: ReferenceError.", [G("execution", [T("test")])], {
      out: ["ReferenceError: Cannot access 'test' before initialization"],
    }),
  ],

  closure: [
    fr(7, "booking() is called: its execution context is created and pushed.", [
      F("booking()", "execution", [U("counter")]),
      G("execution", [Fn("booking"), U("result")]),
    ]),
    fr(2, "counter lives in booking()'s environment.", [
      F("booking()", "execution", [["counter", "0"]]),
      G("execution", [Fn("booking"), U("result")]),
    ]),
    fr(
      3,
      "The inner function is created here. It remembers the environment it was born in.",
      [
        F("booking()", "execution", [["counter", "0"]]),
        G("execution", [Fn("booking"), U("result")]),
      ],
      {
        heap: [
          { id: "e", title: "booking() environment", kind: "env", rows: ["counter = 0"] },
          { id: "f", title: "ƒ inner", kind: "closure", rows: ["[[Environment]] → booking()"] },
        ],
      },
    ),
    fr(
      7,
      "booking() has finished and its context is popped. But its environment is NOT deleted: the inner function still points to it.",
      [G("execution", [Fn("booking"), ["result", "→ ƒ inner", "ref"]])],
      {
        heap: [
          { id: "e", title: "booking() environment", kind: "env", rows: ["counter = 0"] },
          { id: "f", title: "ƒ inner", kind: "closure", rows: ["[[Environment]] → booking()"] },
        ],
      },
    ),
    fr(
      8,
      "result() creates a new context. counter is not in it, so the scope chain continues into the remembered environment.",
      [
        F("result()", "execution", [], { outer: "→ booking() env" }),
        G("execution", [Fn("booking"), ["result", "→ ƒ inner", "ref"]]),
      ],
      {
        heap: [
          { id: "e", title: "booking() environment", kind: "env", rows: ["counter = 0"], hl: true },
          { id: "f", title: "ƒ inner", kind: "closure", rows: ["[[Environment]] → booking()"] },
        ],
        chain: ["result()", "booking() env", "Global"],
      },
    ),
    fr(
      4,
      "++counter updates the remembered variable and logs 1.",
      [
        F("result()", "execution", [], { outer: "→ booking() env" }),
        G("execution", [Fn("booking"), ["result", "→ ƒ inner", "ref"]]),
      ],
      {
        heap: [
          { id: "e", title: "booking() environment", kind: "env", rows: ["counter = 1"], hl: true },
          { id: "f", title: "ƒ inner", kind: "closure", rows: ["[[Environment]] → booking()"] },
        ],
        chain: ["result()", "booking() env", "Global"],
        out: ["1"],
      },
    ),
    fr(
      4,
      "Second call: the same environment, so the count continues.",
      [
        F("result()", "execution", [], { outer: "→ booking() env" }),
        G("execution", [Fn("booking"), ["result", "→ ƒ inner", "ref"]]),
      ],
      {
        heap: [
          { id: "e", title: "booking() environment", kind: "env", rows: ["counter = 2"], hl: true },
          { id: "f", title: "ƒ inner", kind: "closure", rows: ["[[Environment]] → booking()"] },
        ],
        chain: ["result()", "booking() env", "Global"],
        out: ["1", "2"],
      },
    ),
    fr(
      4,
      "Third call. The variable outlived the function that created it: that is a closure.",
      [
        F("result()", "execution", [], { outer: "→ booking() env" }),
        G("execution", [Fn("booking"), ["result", "→ ƒ inner", "ref"]]),
      ],
      {
        heap: [
          { id: "e", title: "booking() environment", kind: "env", rows: ["counter = 3"], hl: true },
          { id: "f", title: "ƒ inner", kind: "closure", rows: ["[[Environment]] → booking()"] },
        ],
        chain: ["result()", "booking() env", "Global"],
        out: ["1", "2", "3"],
      },
    ),
  ],

  closureTwo: [
    fr(
      7,
      "a = booking(): one call, one environment, one inner function bound to it.",
      [G("execution", [Fn("booking"), ["a", "→ ƒ#1", "ref"], U("b")])],
      {
        heap: [
          { id: "e1", title: "env #1", kind: "env", rows: ["counter = 0"] },
          { id: "f1", title: "ƒ #1", kind: "closure", rows: ["[[Environment]] → env #1"] },
        ],
      },
    ),
    fr(
      8,
      "b = booking(): a NEW call creates a NEW environment and a new function. Nothing is shared.",
      [G("execution", [Fn("booking"), ["a", "→ ƒ#1", "ref"], ["b", "→ ƒ#2", "ref"]])],
      {
        heap: [
          { id: "e1", title: "env #1", kind: "env", rows: ["counter = 0"] },
          { id: "f1", title: "ƒ #1", kind: "closure", rows: ["[[Environment]] → env #1"] },
          { id: "e2", title: "env #2", kind: "env", rows: ["counter = 0"] },
          { id: "f2", title: "ƒ #2", kind: "closure", rows: ["[[Environment]] → env #2"] },
        ],
      },
    ),
    fr(
      9,
      "a() uses env #1 only: logs 1.",
      [G("execution", [Fn("booking"), ["a", "→ ƒ#1", "ref"], ["b", "→ ƒ#2", "ref"]])],
      {
        heap: [
          { id: "e1", title: "env #1", kind: "env", rows: ["counter = 1"], hl: true },
          { id: "f1", title: "ƒ #1", kind: "closure", rows: ["[[Environment]] → env #1"] },
          { id: "e2", title: "env #2", kind: "env", rows: ["counter = 0"] },
          { id: "f2", title: "ƒ #2", kind: "closure", rows: ["[[Environment]] → env #2"] },
        ],
        out: ["1"],
      },
    ),
    fr(
      10,
      "a() again: 2.",
      [G("execution", [Fn("booking"), ["a", "→ ƒ#1", "ref"], ["b", "→ ƒ#2", "ref"]])],
      {
        heap: [
          { id: "e1", title: "env #1", kind: "env", rows: ["counter = 2"], hl: true },
          { id: "f1", title: "ƒ #1", kind: "closure", rows: ["[[Environment]] → env #1"] },
          { id: "e2", title: "env #2", kind: "env", rows: ["counter = 0"] },
          { id: "f2", title: "ƒ #2", kind: "closure", rows: ["[[Environment]] → env #2"] },
        ],
        out: ["1", "2"],
      },
    ),
    fr(
      11,
      "b() starts from its own env #2: logs 1.",
      [G("execution", [Fn("booking"), ["a", "→ ƒ#1", "ref"], ["b", "→ ƒ#2", "ref"]])],
      {
        heap: [
          { id: "e1", title: "env #1", kind: "env", rows: ["counter = 2"] },
          { id: "f1", title: "ƒ #1", kind: "closure", rows: ["[[Environment]] → env #1"] },
          { id: "e2", title: "env #2", kind: "env", rows: ["counter = 1"], hl: true },
          { id: "f2", title: "ƒ #2", kind: "closure", rows: ["[[Environment]] → env #2"] },
        ],
        out: ["1", "2", "1"],
      },
    ),
  ],

  closureBank: [
    fr(8, "createAccount() runs: balance is created in its environment.", [
      F("createAccount()", "execution", [["balance", "100"]]),
      G("execution", [Fn("createAccount"), U("mine")]),
    ]),
    fr(
      3,
      "The inner function deposit is created and remembers this environment.",
      [
        F("createAccount()", "execution", [["balance", "100"]]),
        G("execution", [Fn("createAccount"), U("mine")]),
      ],
      {
        heap: [
          { id: "e", title: "createAccount() env", kind: "env", rows: ["balance = 100"] },
          { id: "f", title: "ƒ deposit", kind: "closure", rows: ["[[Environment]] → env"] },
        ],
      },
    ),
    fr(
      8,
      "createAccount() is popped. mine holds deposit, and deposit keeps balance alive.",
      [G("execution", [Fn("createAccount"), ["mine", "→ ƒ deposit", "ref"]])],
      {
        heap: [
          { id: "e", title: "createAccount() env", kind: "env", rows: ["balance = 100"] },
          { id: "f", title: "ƒ deposit", kind: "closure", rows: ["[[Environment]] → env"] },
        ],
      },
    ),
    fr(
      4,
      "mine(50): balance is not local, so it is read from the remembered environment and updated.",
      [
        F("deposit()", "execution", [["n", "50"]], { outer: "→ createAccount() env" }),
        G("execution", [Fn("createAccount"), ["mine", "→ ƒ deposit", "ref"]]),
      ],
      {
        heap: [
          { id: "e", title: "createAccount() env", kind: "env", rows: ["balance = 150"], hl: true },
          { id: "f", title: "ƒ deposit", kind: "closure", rows: ["[[Environment]] → env"] },
        ],
        chain: ["deposit()", "createAccount() env", "Global"],
      },
    ),
    fr(
      9,
      "The returned 150 is logged.",
      [G("execution", [Fn("createAccount"), ["mine", "→ ƒ deposit", "ref"]])],
      {
        heap: [
          { id: "e", title: "createAccount() env", kind: "env", rows: ["balance = 150"] },
          { id: "f", title: "ƒ deposit", kind: "closure", rows: ["[[Environment]] → env"] },
        ],
        out: ["150"],
      },
    ),
    fr(
      10,
      "mine(25) continues from 150: 175.",
      [G("execution", [Fn("createAccount"), ["mine", "→ ƒ deposit", "ref"]])],
      {
        heap: [
          { id: "e", title: "createAccount() env", kind: "env", rows: ["balance = 175"], hl: true },
          { id: "f", title: "ƒ deposit", kind: "closure", rows: ["[[Environment]] → env"] },
        ],
        out: ["150", "175"],
      },
    ),
    fr(
      11,
      "From the outside there is no balance: it is reachable only through deposit. A closure gives private state.",
      [G("execution", [Fn("createAccount"), ["mine", "→ ƒ deposit", "ref"]])],
      {
        heap: [
          { id: "e", title: "createAccount() env", kind: "env", rows: ["balance = 175"] },
          { id: "f", title: "ƒ deposit", kind: "closure", rows: ["[[Environment]] → env"] },
        ],
        out: ["150", "175", "ReferenceError: balance is not defined"],
      },
    ),
  ],
};
