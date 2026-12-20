/**
 * Programs that Day 1 slides step through or show with a result. `out` is what the slide claims the
 * program prints; src/test/day-1.test.ts runs every program for real and compares.
 */
export interface Demo {
  code: string;
  /** Lines (1-based) before which the tracer pauses. Always whole statements. */
  probes: number[];
  /** Variables drawn as boxes. */
  watch: string[];
  /** What the line about to run does, keyed by line number. */
  notes: Record<number, string>;
  done: string;
  /** Console output of the finished program (verified by tests). */
  out: string[];
  prompts?: (string | null)[];
  confirms?: boolean[];
  file?: string;
}

export const DEMOS = {
  declareAssign: {
    code: `var x;
x = 10;
var y = 5;
x = "mona";
console.log(x, typeof x);`,
    probes: [1, 2, 3, 4, 5],
    watch: ["x", "y"],
    notes: {
      1: "Declare: JavaScript creates a box named x. Nothing was put inside, so it holds undefined.",
      2: "Assign: put the number 10 into the box.",
      3: "Declare and assign in one line: create y and store 5 in it.",
      4: "Same box, a different kind of value. JavaScript does not mind.",
      5: "Print the value, then its type.",
    },
    done: "x now holds text. The type belongs to the value, not to the box.",
    out: ["mona string"],
  },

  reassign: {
    code: `var x = 5.4;
x = 10;
console.log(x);
console.log(typeof x);`,
    probes: [1, 2, 3, 4],
    watch: ["x"],
    notes: {
      1: "Declare x and store 5.4 in it.",
      2: "Reassign: the old value is replaced. The box is the same one.",
      3: "Print what the box holds now.",
      4: "5.4 and 10 are both numbers. JavaScript has a single number type.",
    },
    done: "One box, two values over time. Only the last one is kept.",
    out: ["10", "number"],
  },

  redeclare: {
    code: `var x = 7;
var x = 5;
console.log(x);`,
    probes: [1, 2, 3],
    watch: ["x"],
    notes: {
      1: "Declare x and store 7.",
      2: "Declare x again. No second box appears: JavaScript reuses the same one, so this acts like x = 5.",
      3: "Only the last value is left.",
    },
    done: "No error, no warning. That is why careless redeclaring is risky.",
    out: ["5"],
  },

  comma: {
    code: `var x = 2;
var y = (x += 1, x * 2);
console.log(x);
console.log(y);`,
    probes: [1, 2, 3, 4],
    watch: ["x", "y"],
    notes: {
      1: "Start with x = 2.",
      2: "The comma operator runs x += 1 first (x becomes 3), throws that result away, then evaluates x * 2 = 6 and keeps only that.",
      3: "x was changed by the left part.",
      4: "y received the value of the last expression.",
    },
    done: "Comma operator: run everything left to right, keep the last value.",
    out: ["3", "6"],
  },

  incrementLecture: {
    code: `var x = 3;
console.log(x++);
console.log(x);
console.log(++x);
console.log(x++);
console.log(x);`,
    probes: [1, 2, 3, 4, 5, 6],
    watch: ["x"],
    notes: {
      1: "Start with x = 3.",
      2: "x++ hands out the current value (3) first, then adds 1. Watch x change after the print.",
      3: "x really did grow by 1.",
      4: "++x adds 1 first (x becomes 5), then hands out the new value.",
      5: "x++ again: hand out 5, then x becomes 6.",
      6: "The final value.",
    },
    done: "Prefix changes first, postfix hands out first.",
    out: ["3", "4", "5", "5", "6"],
  },

  miniApp: {
    code: `var age = Number(prompt("Enter your age"));
var price = age < 12 ? 20 : age < 60 ? 50 : 30;
var ok = confirm("Ticket: " + price + " EGP. Buy it?");
if (ok) {
    alert("Enjoy the movie!");
    document.writeln("Paid " + price + " EGP");
} else {
    console.log("Maybe next time");
}`,
    probes: [1, 2, 3, 4, 5, 6, 8],
    watch: ["age", "price", "ok"],
    notes: {
      1: "prompt asks the user and returns text. Number(...) converts that text into a number.",
      2: "A nested ternary picks the price: under 12 pays 20, under 60 pays 50, otherwise 30.",
      3: "confirm asks a yes / no question and returns true or false.",
      4: "if checks the answer.",
      5: "OK was pressed, so the first branch runs. alert tells the user.",
      6: "document.writeln writes a line into the page.",
      8: "Cancel was pressed, so the else branch runs and logs to the console.",
    },
    done: "Variables, conversion, a ternary, an if and every user-communication tool in one program.",
    out: [],
    prompts: ["25"],
    confirms: [true],
  },
} satisfies Record<string, Demo>;

export type DemoKey = keyof typeof DEMOS;

/** Static code blocks that show a result (verified like the demos above). */
export const SNIPPETS = {
  falsyBoolean: { code: "console.log(Boolean(-1));", out: ["true"] },
  typeofNaN: { code: "console.log(typeof NaN);", out: ["number"] },
  typeofNull: { code: "console.log(typeof null);", out: ["object"] },
  nanSpreads: { code: "console.log(NaN + 5, NaN - 5, NaN * 2);", out: ["NaN NaN NaN"] },
  nanNeverEqual: {
    code: "console.log(NaN == NaN, NaN === NaN);",
    out: ["false false"],
  },
  zeroFallback: { code: "var count = 0;\nconsole.log(count || 10);", out: ["10"] },
  power: { code: "console.log(3 ** 2);", out: ["9"] },
  division: { code: "console.log(7 / 2);\nconsole.log(7 % 2);", out: ["3.5", "1"] },
  concatNotCoercion: { code: 'console.log("mona" + " mohamed");', out: ["mona mohamed"] },
  implicit: { code: 'console.log("5" * 2);', out: ["10"] },
  explicit: { code: 'console.log(Number("5") * 2);', out: ["10"] },
  inlineQuote: {
    code: "var age = 20;\nconsole.log('age is ${age}');",
    out: ["age is ${age}"],
  },
} satisfies Record<string, { code: string; out: string[] }>;
