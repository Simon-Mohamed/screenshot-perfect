/**
 * Day 4: how JavaScript works behind the scenes. Every code sample here is really run by
 * `src/test/day-4.test.ts` (as a classic script, like a browser would), and every printed result and
 * every walkthrough frame is checked against that run.
 */

export interface Sample {
  code: string;
  /** What the console shows, an uncaught error counting as its last line. */
  out: string[];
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
var btn = document.querySelector("#btn");
console.log(btn);
btn.addEvenetListener("click", function () {});
console.log("Line 2");`,
    out: ["Line 1", '<button id="btn">', "TypeError: btn.addEvenetListener is not a function"],
  },
  stack: {
    code: `var firstName = "omar";
var firstFunc = function () {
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
    out: ["3"],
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
  overflow: {
    code: `function recurse() {
  recurse();
}
recurse();`,
    out: ["RangeError: Maximum call stack size exceeded"],
  },
  thisMethod: {
    code: `var jonas = {
  year: 1989,
  calcAge: function () {
    return 2037 - this.year;
  }
};
console.log(jonas.calcAge());`,
    out: ["48"],
  },
  thisSloppy: {
    code: `function test() {
  console.log(this === globalThis);
}
test();`,
    out: ["true"],
  },
  thisStrict: {
    code: `"use strict";
function test() {
  console.log(this);
}
test();`,
    out: ["undefined"],
  },
  thisArrow: {
    code: `var user = {
  name: "Ali",
  later: function () {
    var arrow = () => this.name;
    return arrow();
  }
};
console.log(user.later());`,
    out: ["Ali"],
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
  sloppyGlobal: {
    code: `x = 5;
console.log(x);`,
    out: ["5"],
  },
  strictGlobal: {
    code: `"use strict";
x = 5;
console.log(x);`,
    out: ["ReferenceError: x is not defined"],
  },
  sloppyDup: {
    code: `function test(a, a, b) {
  console.log(a + b);
}
test(2, 3, 4);`,
    out: ["7"],
  },
  strictDup: {
    code: `"use strict";
function test(a, a, b) {
  console.log(a + b);
}
test(2, 3, 4);`,
    out: ["SyntaxError: Duplicate parameter name not allowed in this context"],
  },
  scope: {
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
    out: ["ali 30 Developer male", "ReferenceError: salary is not defined"],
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
  blockConst: {
    code: `if (true) {
  const x = 10;
}
console.log(x);`,
    out: ["ReferenceError: x is not defined"],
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
  hoistVar: {
    code: `console.log(x);
var x = 10;
console.log(x);`,
    out: ["undefined", "10"],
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
  tdz: {
    code: `console.log(x);
let x = 5;
console.log(x);`,
    out: ["ReferenceError: Cannot access 'x' before initialization"],
  },
  notDefined: {
    code: `console.log(y);`,
    out: ["ReferenceError: y is not defined"],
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
  closure: {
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
    out: ["0", "1", "2"],
  },
  closureTwo: {
    code: `function booking() {
  var counter = 0;
  return function () {
    console.log(counter++);
  };
}
var a = booking();
var b = booking();
a();
a();
b();`,
    out: ["0", "1", "0"],
  },
  primitives: {
    code: `var a = 5;
var b = a;
b = 9;
console.log(a, b);`,
    out: ["5 9"],
  },
  refs: {
    code: `var me = { name: "Jonas", age: 46 };
var friend = me;
friend.age = 47;
console.log(me.age);`,
    out: ["47"],
  },
  lifecycle: {
    code: `function convert() {
  var temp = 23.7;
  temp = temp + 5;
  return Math.round(temp);
}
console.log(convert());`,
    out: ["29"],
  },
  runtime: {
    code: `console.log("start");
setTimeout(function () {
  console.log("timer");
}, 2000);
btn.addEventListener("click", function () {
  console.log("click");
});
console.log("end");`,
    out: ["start", "end", "timer", "click"],
  },
};

/* ───────── tokens and AST of  var AST = "is Tree";  (checked against acorn in the tests) ───────── */

export const AST_SRC = 'var AST = "is Tree";';

export const AST_TOKENS: { text: string; kind: string; node: string }[] = [
  { text: "var", kind: "Keyword", node: '"kind": "var"' },
  { text: "AST", kind: "Identifier", node: '"name": "AST"' },
  { text: "=", kind: "Equal", node: '"type": "VariableDeclarator"' },
  { text: '"is Tree"', kind: "String", node: '"value": "is Tree"' },
  { text: ";", kind: "Semicolon", node: '"type": "VariableDeclaration"' },
];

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
export const AST_JSON = JSON.stringify(AST_TREE, null, 2);

/* ───────── the call-stack machine: frames ───────── */

export type St = "undef" | "tdz" | "fn" | "ref" | "dead";
export interface V {
  n: string;
  v: string;
  st?: St;
}
export interface EC {
  name: string;
  kind: "global" | "fn" | "block";
  vars: V[];
}
export interface HeapItem {
  id: string;
  title: string;
  rows?: string[];
  kind?: "fn" | "obj" | "closure";
}
export interface MFrame {
  line: number;
  note: string;
  /** Top of the stack first. */
  stack: EC[];
  heap?: HeapItem[];
  out?: string[];
  /** The scope chain of the running context, innermost first. */
  chain?: string[];
}

type VarSpec = [string, string, St?];
const ec = (name: string, kind: EC["kind"], ...vars: VarSpec[]): EC => ({
  name,
  kind,
  vars: vars.map(([n, v, st]) => (st ? { n, v, st } : { n, v })),
});
const G = (...vars: VarSpec[]) => ec("Global", "global", ...vars);
const F = (name: string, ...vars: VarSpec[]) => ec(name, "fn", ...vars);
const fr = (
  line: number,
  note: string,
  stack: EC[],
  extra: Partial<Pick<MFrame, "heap" | "out" | "chain">> = {},
): MFrame => ({ line, note, stack, ...extra });

const fnF: VarSpec = ["firstFunc", "ƒ firstFunc", "fn"];
const fnS: VarSpec = ["second", "ƒ second", "fn"];

export const W: Record<string, MFrame[]> = {
  stack: [
    fr(
      1,
      "Creation phase: before any line runs, the engine scans the top level and registers every name.",
      [
        G(["firstName", "undefined", "undef"], ["firstFunc", "undefined", "undef"], fnS, [
          "result",
          "undefined",
          "undef",
        ]),
      ],
    ),
    fr(1, "Execution phase, line 1: firstName gets its value.", [
      G(["firstName", '"omar"'], ["firstFunc", "undefined", "undef"], fnS, [
        "result",
        "undefined",
        "undef",
      ]),
    ]),
    fr(
      2,
      "firstFunc is a var holding a function expression: it only becomes a function when this line runs.",
      [G(["firstName", '"omar"'], fnF, fnS, ["result", "undefined", "undef"])],
    ),
    fr(
      12,
      "Calling firstFunc() creates a new execution context and pushes it on top of the stack.",
      [
        F("firstFunc()", ["a", "undefined", "undef"], ["b", "undefined", "undef"]),
        G(["firstName", '"omar"'], fnF, fnS, ["result", "undefined", "undef"]),
      ],
    ),
    fr(3, "Inside firstFunc: a gets 1.", [
      F("firstFunc()", ["a", "1"], ["b", "undefined", "undef"]),
      G(["firstName", '"omar"'], fnF, fnS, ["result", "undefined", "undef"]),
    ]),
    fr(
      4,
      "second() is called: firstFunc pauses exactly here and second gets its own context on top.",
      [
        F("second()", ["c", "undefined", "undef"]),
        F("firstFunc()", ["a", "1"], ["b", "undefined", "undef"]),
        G(["firstName", '"omar"'], fnF, fnS, ["result", "undefined", "undef"]),
      ],
    ),
    fr(9, "c becomes 2.", [
      F("second()", ["c", "2"]),
      F("firstFunc()", ["a", "1"], ["b", "undefined", "undef"]),
      G(["firstName", '"omar"'], fnF, fnS, ["result", "undefined", "undef"]),
    ]),
    fr(10, "return c: second hands back 2 and its context is about to be popped.", [
      F("second()", ["c", "2"], ["return", "2", "ref"]),
      F("firstFunc()", ["a", "1"], ["b", "undefined", "undef"]),
      G(["firstName", '"omar"'], fnF, fnS, ["result", "undefined", "undef"]),
    ]),
    fr(4, "Popped. Back in firstFunc exactly where it paused: b receives the returned 2.", [
      F("firstFunc()", ["a", "1"], ["b", "2"]),
      G(["firstName", '"omar"'], fnF, fnS, ["result", "undefined", "undef"]),
    ]),
    fr(5, "a = 1 + 2.", [
      F("firstFunc()", ["a", "3"], ["b", "2"]),
      G(["firstName", '"omar"'], fnF, fnS, ["result", "undefined", "undef"]),
    ]),
    fr(6, "return a: firstFunc is finished too and is about to be popped.", [
      F("firstFunc()", ["a", "3"], ["b", "2"], ["return", "3", "ref"]),
      G(["firstName", '"omar"'], fnF, fnS, ["result", "undefined", "undef"]),
    ]),
    fr(12, "Only the global context is left, and result finally receives 3.", [
      G(["firstName", '"omar"'], fnF, fnS, ["result", "3"]),
    ]),
    fr(
      13,
      "console.log(result) prints 3.",
      [G(["firstName", '"omar"'], fnF, fnS, ["result", "3"])],
      { out: ["3"] },
    ),
  ],

  hoistMix: [
    fr(
      1,
      "Creation phase: the engine scans the whole file first, like a seating plan made before the guests arrive.",
      [
        G(
          ["city", "undefined", "undef"],
          ["age", "‹uninitialized›", "tdz"],
          ["greet", "ƒ greet", "fn"],
        ),
      ],
    ),
    fr(
      1,
      "var city was seated with undefined, so this logs undefined, not an error.",
      [
        G(
          ["city", "undefined", "undef"],
          ["age", "‹uninitialized›", "tdz"],
          ["greet", "ƒ greet", "fn"],
        ),
      ],
      { out: ["undefined"] },
    ),
    fr(
      2,
      "A function declaration is hoisted completely: calling it early is fine.",
      [
        F("greet()"),
        G(
          ["city", "undefined", "undef"],
          ["age", "‹uninitialized›", "tdz"],
          ["greet", "ƒ greet", "fn"],
        ),
      ],
      { out: ["undefined"] },
    ),
    fr(
      7,
      "It prints hi, then its context is popped.",
      [
        F("greet()"),
        G(
          ["city", "undefined", "undef"],
          ["age", "‹uninitialized›", "tdz"],
          ["greet", "ƒ greet", "fn"],
        ),
      ],
      { out: ["undefined", "hi"] },
    ),
    fr(
      3,
      "age exists, but it is still in its temporal dead zone: touching it throws. Lines 4 and 5 never run.",
      [
        G(
          ["city", "undefined", "undef"],
          ["age", "‹uninitialized›", "tdz"],
          ["greet", "ƒ greet", "fn"],
        ),
      ],
      { out: ["undefined", "hi", "ReferenceError: Cannot access 'age' before initialization"] },
    ),
  ],

  tdz: [
    fr(
      1,
      "Creation phase: x is registered, but a let is NOT given undefined. It is parked in the temporal dead zone.",
      [G(["x", "‹uninitialized›", "tdz"])],
    ),
    fr(
      1,
      "Reading x inside the dead zone throws, and the program stops. Lines 2 and 3 never run.",
      [G(["x", "‹uninitialized›", "tdz"])],
      { out: ["ReferenceError: Cannot access 'x' before initialization"] },
    ),
  ],

  scope: [
    fr(
      15,
      "first() is called and its context is pushed. The engine remembers where first was written: in the global scope.",
      [
        F("first()", ["age", "undefined", "undef"], ["gender", "undefined", "undef"], fnS),
        G(["myName", '"ali"'], ["first", "ƒ first", "fn"]),
      ],
      { chain: ["first()", "Global"] },
    ),
    fr(
      6,
      "var gender ignores the if block and belongs to first(). The const salary stays inside the block.",
      [
        F("first()", ["age", "30"], ["gender", '"male"'], fnS),
        G(["myName", '"ali"'], ["first", "ƒ first", "fn"]),
      ],
      { chain: ["first()", "Global"] },
    ),
    fr(
      13,
      "second() runs on top. Its chain is second → first → Global, because that is where it was written.",
      [
        F("second()", ["job", "undefined", "undef"]),
        F("first()", ["age", "30"], ["gender", '"male"'], fnS),
        G(["myName", '"ali"'], ["first", "ƒ first", "fn"]),
      ],
      { chain: ["second()", "first()", "Global"] },
    ),
    fr(
      10,
      "myName is found in Global, age and gender in first(), job right here: lookup walks outwards.",
      [
        F("second()", ["job", '"Developer"']),
        F("first()", ["age", "30"], ["gender", '"male"'], fnS),
        G(["myName", '"ali"'], ["first", "ƒ first", "fn"]),
      ],
      { chain: ["second()", "first()", "Global"], out: ["ali 30 Developer male"] },
    ),
    fr(
      11,
      "salary is nowhere on the chain (the if block is not a parent of second): ReferenceError.",
      [
        F("second()", ["job", '"Developer"']),
        F("first()", ["age", "30"], ["gender", '"male"'], fnS),
        G(["myName", '"ali"'], ["first", "ƒ first", "fn"]),
      ],
      {
        chain: ["second()", "first()", "Global"],
        out: ["ali 30 Developer male", "ReferenceError: salary is not defined"],
      },
    ),
  ],

  chain: [
    fr(
      2,
      "first() is called from the top level.",
      [
        F("first()", ["b", "undefined", "undef"], fnS),
        G(["a", '"Jonas"'], ["first", "ƒ first", "fn"], ["third", "ƒ third", "fn"]),
      ],
      { chain: ["first()", "Global"] },
    ),
    fr(
      5,
      "first() calls second().",
      [
        F("second()", ["c", "undefined", "undef"]),
        F("first()", ["b", '"Hello!"'], fnS),
        G(["a", '"Jonas"'], ["first", "ƒ first", "fn"], ["third", "ƒ third", "fn"]),
      ],
      { chain: ["second()", "first()", "Global"] },
    ),
    fr(
      8,
      "second() calls third(). The call stack is now four deep.",
      [
        F("third()", ["d", "undefined", "undef"]),
        F("second()", ["c", '"Hi!"']),
        F("first()", ["b", '"Hello!"'], fnS),
        G(["a", '"Jonas"'], ["first", "ƒ first", "fn"], ["third", "ƒ third", "fn"]),
      ],
      { chain: ["third()", "Global"] },
    ),
    fr(
      13,
      "But third was WRITTEN at the top level, so its scope chain is just third → Global. c and b are not on it.",
      [
        F("third()", ["d", '"Hey!"']),
        F("second()", ["c", '"Hi!"']),
        F("first()", ["b", '"Hello!"'], fnS),
        G(["a", '"Jonas"'], ["first", "ƒ first", "fn"], ["third", "ƒ third", "fn"]),
      ],
      { chain: ["third()", "Global"], out: ["ReferenceError: c is not defined"] },
    ),
  ],

  closure: [
    fr(7, "booking() is called: a new context with its own counter.", [
      F("booking()", ["counter", "0"]),
      G(["booking", "ƒ booking", "fn"], ["result", "undefined", "undef"]),
    ]),
    fr(
      3,
      "return function () {…}: the function is created inside booking(), so it is born next to counter.",
      [
        F("booking()", ["counter", "0"], ["return", "ƒ", "ref"]),
        G(["booking", "ƒ booking", "fn"], ["result", "undefined", "undef"]),
      ],
      {
        heap: [
          {
            id: "f",
            title: "ƒ anonymous",
            kind: "closure",
            rows: ["[[Environment]] →", "counter = 0"],
          },
        ],
      },
    ),
    fr(
      7,
      "booking() is popped, yet result holds the function, and the function still holds counter.",
      [G(["booking", "ƒ booking", "fn"], ["result", "→ ƒ", "ref"])],
      {
        heap: [
          {
            id: "f",
            title: "ƒ anonymous",
            kind: "closure",
            rows: ["[[Environment]] →", "counter = 0"],
          },
        ],
      },
    ),
    fr(
      4,
      "result() runs. counter is not in its own context, so it follows its backpack: logs 0, then counter becomes 1.",
      [F("result()"), G(["booking", "ƒ booking", "fn"], ["result", "→ ƒ", "ref"])],
      {
        heap: [
          {
            id: "f",
            title: "ƒ anonymous",
            kind: "closure",
            rows: ["[[Environment]] →", "counter = 1"],
          },
        ],
        out: ["0"],
        chain: ["result()", "closure: counter", "Global"],
      },
    ),
    fr(
      4,
      "Second call: the same counter is used, so it logs 1.",
      [F("result()"), G(["booking", "ƒ booking", "fn"], ["result", "→ ƒ", "ref"])],
      {
        heap: [
          {
            id: "f",
            title: "ƒ anonymous",
            kind: "closure",
            rows: ["[[Environment]] →", "counter = 2"],
          },
        ],
        out: ["0", "1"],
        chain: ["result()", "closure: counter", "Global"],
      },
    ),
    fr(
      4,
      "Third call logs 2. The variable outlived the context that created it: that is a closure.",
      [F("result()"), G(["booking", "ƒ booking", "fn"], ["result", "→ ƒ", "ref"])],
      {
        heap: [
          {
            id: "f",
            title: "ƒ anonymous",
            kind: "closure",
            rows: ["[[Environment]] →", "counter = 3"],
          },
        ],
        out: ["0", "1", "2"],
        chain: ["result()", "closure: counter", "Global"],
      },
    ),
  ],

  closureTwo: [
    fr(
      7,
      "a = booking(): first closure with its own counter.",
      [G(["a", "→ ƒ#1", "ref"], ["b", "undefined", "undef"])],
      { heap: [{ id: "f1", title: "ƒ #1", kind: "closure", rows: ["counter = 0"] }] },
    ),
    fr(
      8,
      "b = booking(): a second call makes a second counter.",
      [G(["a", "→ ƒ#1", "ref"], ["b", "→ ƒ#2", "ref"])],
      {
        heap: [
          { id: "f1", title: "ƒ #1", kind: "closure", rows: ["counter = 0"] },
          { id: "f2", title: "ƒ #2", kind: "closure", rows: ["counter = 0"] },
        ],
      },
    ),
    fr(
      9,
      "a() logs 0 and bumps only its own counter.",
      [G(["a", "→ ƒ#1", "ref"], ["b", "→ ƒ#2", "ref"])],
      {
        heap: [
          { id: "f1", title: "ƒ #1", kind: "closure", rows: ["counter = 1"] },
          { id: "f2", title: "ƒ #2", kind: "closure", rows: ["counter = 0"] },
        ],
        out: ["0"],
      },
    ),
    fr(10, "a() again: 1.", [G(["a", "→ ƒ#1", "ref"], ["b", "→ ƒ#2", "ref"])], {
      heap: [
        { id: "f1", title: "ƒ #1", kind: "closure", rows: ["counter = 2"] },
        { id: "f2", title: "ƒ #2", kind: "closure", rows: ["counter = 0"] },
      ],
      out: ["0", "1"],
    }),
    fr(
      11,
      "b() starts from its own 0. Each closure carries a private backpack.",
      [G(["a", "→ ƒ#1", "ref"], ["b", "→ ƒ#2", "ref"])],
      {
        heap: [
          { id: "f1", title: "ƒ #1", kind: "closure", rows: ["counter = 2"] },
          { id: "f2", title: "ƒ #2", kind: "closure", rows: ["counter = 1"] },
        ],
        out: ["0", "1", "0"],
      },
    ),
  ],

  refs: [
    fr(
      1,
      "An object literal is allocated in the heap. me holds only its address.",
      [G(["me", "→ #1", "ref"], ["friend", "undefined", "undef"])],
      { heap: [{ id: "1", title: "#1", kind: "obj", rows: ['name: "Jonas"', "age: 46"] }] },
    ),
    fr(
      2,
      "friend = me copies the address, not the object: two names, one object.",
      [G(["me", "→ #1", "ref"], ["friend", "→ #1", "ref"])],
      { heap: [{ id: "1", title: "#1", kind: "obj", rows: ['name: "Jonas"', "age: 46"] }] },
    ),
    fr(
      3,
      "friend.age = 47 follows the address and changes the one shared object.",
      [G(["me", "→ #1", "ref"], ["friend", "→ #1", "ref"])],
      { heap: [{ id: "1", title: "#1", kind: "obj", rows: ['name: "Jonas"', "age: 47"] }] },
    ),
    fr(4, "So me.age is 47 too.", [G(["me", "→ #1", "ref"], ["friend", "→ #1", "ref"])], {
      heap: [{ id: "1", title: "#1", kind: "obj", rows: ['name: "Jonas"', "age: 47"] }],
      out: ["47"],
    }),
  ],

  primitives: [
    fr(1, "A primitive lives right in the stack slot of its variable.", [
      G(["a", "5"], ["b", "undefined", "undef"]),
    ]),
    fr(2, "b = a copies the VALUE 5 into a new slot.", [G(["a", "5"], ["b", "5"])]),
    fr(3, "Changing b changes only b.", [G(["a", "5"], ["b", "9"])]),
    fr(4, "a is untouched: 5 9.", [G(["a", "5"], ["b", "9"])], { out: ["5 9"] }),
  ],

  lifecycle: [
    fr(6, "convert() is called: a new context is pushed.", [
      F("convert()", ["temp", "undefined", "undef"]),
      G(["convert", "ƒ convert", "fn"]),
    ]),
    fr(2, "1 · Allocate: the engine reserves memory for 23.7 and temp points to it.", [
      F("convert()", ["temp", "23.7"]),
      G(["convert", "ƒ convert", "fn"]),
    ]),
    fr(3, "2 · Use: the value is read and written: 23.7 + 5.", [
      F("convert()", ["temp", "28.7"]),
      G(["convert", "ƒ convert", "fn"]),
    ]),
    fr(4, "The result is rounded and returned.", [
      F("convert()", ["temp", "28.7"], ["return", "29", "ref"]),
      G(["convert", "ƒ convert", "fn"]),
    ]),
    fr(
      6,
      "3 · Release: the context pops, its variable environment is simply deleted. The memory can be reused.",
      [G(["convert", "ƒ convert", "fn"])],
      { out: ["29"] },
    ),
  ],
};

/* ───────── the runtime board: engine + Web APIs + queue + event loop ───────── */

export interface RFrame {
  line: number;
  note: string;
  stack: string[];
  webapis: string[];
  queue: string[];
  out: string[];
  lit: ("stack" | "webapis" | "queue" | "loop")[];
}

export const RUNTIME: RFrame[] = [
  {
    line: 1,
    note: "The engine runs the top-level code on the call stack, one thing at a time.",
    stack: ['log("start")'],
    webapis: [],
    queue: [],
    out: ["start"],
    lit: ["stack"],
  },
  {
    line: 2,
    note: "setTimeout is not part of the engine: the browser's Web API starts the 2 second timer and keeps the callback.",
    stack: ["setTimeout()"],
    webapis: ["⏱ timer 2s → timerCb"],
    queue: [],
    out: ["start"],
    lit: ["stack", "webapis"],
  },
  {
    line: 5,
    note: "addEventListener also hands work to the browser. The stack is free again right away.",
    stack: ["addEventListener()"],
    webapis: ["⏱ timer 2s → timerCb", "👆 click on #btn → clickCb"],
    queue: [],
    out: ["start"],
    lit: ["stack", "webapis"],
  },
  {
    line: 8,
    note: "The rest of the script keeps running while the browser waits: end is printed before the timer.",
    stack: ['log("end")'],
    webapis: ["⏱ timer 2s → timerCb", "👆 click on #btn → clickCb"],
    queue: [],
    out: ["start", "end"],
    lit: ["stack"],
  },
  {
    line: 3,
    note: "Two seconds later the timer finishes: its callback waits in the callback queue.",
    stack: [],
    webapis: ["👆 click on #btn → clickCb"],
    queue: ["timerCb"],
    out: ["start", "end"],
    lit: ["webapis", "queue"],
  },
  {
    line: 3,
    note: "The event loop checks: is the stack empty? Yes, so it moves the callback onto the stack.",
    stack: ["timerCb()"],
    webapis: ["👆 click on #btn → clickCb"],
    queue: [],
    out: ["start", "end", "timer"],
    lit: ["loop", "stack"],
  },
  {
    line: 6,
    note: "The user clicks: clickCb joins the queue and waits for the same empty stack.",
    stack: [],
    webapis: ["👆 click on #btn → clickCb"],
    queue: ["clickCb"],
    out: ["start", "end", "timer"],
    lit: ["webapis", "queue"],
  },
  {
    line: 6,
    note: "The event loop moves it to the stack and it runs.",
    stack: ["clickCb()"],
    webapis: ["👆 click on #btn → clickCb"],
    queue: [],
    out: ["start", "end", "timer", "click"],
    lit: ["loop", "stack"],
  },
];

/* ───────── scope rings ───────── */

export interface ScopeNode {
  id: string;
  title: string;
  vars: string[];
  children?: ScopeNode[];
}
export const SCOPE_TREE: ScopeNode = {
  id: "global",
  title: "Global scope",
  vars: ["myName", "first"],
  children: [
    {
      id: "first",
      title: "first() scope",
      vars: ["age", "gender", "second"],
      children: [
        { id: "if", title: "if block", vars: ["salary"] },
        { id: "second", title: "second() scope", vars: ["job"] },
      ],
    },
  ],
};
export interface Lookup {
  name: string;
  /** Scope ids, inner to outer, that the engine searches. */
  path: string[];
  found: string | null;
  why: string;
}
export const LOOKUPS: Lookup[] = [
  {
    name: "job",
    path: ["second"],
    found: "second",
    why: "Found immediately in the current scope.",
  },
  {
    name: "age",
    path: ["second", "first"],
    found: "first",
    why: "Not in second(), so look one level out: found in first().",
  },
  {
    name: "myName",
    path: ["second", "first", "global"],
    found: "global",
    why: "Two levels out: a global variable is visible everywhere.",
  },
  {
    name: "gender",
    path: ["second", "first"],
    found: "first",
    why: "var ignores the if block, so gender really lives in first().",
  },
  {
    name: "salary",
    path: ["second", "first", "global"],
    found: null,
    why: "salary sits in the if block, which is a sibling of second(), not a parent. Nothing on the chain has it: ReferenceError.",
  },
];
