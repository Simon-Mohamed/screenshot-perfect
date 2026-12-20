/**
 * Day 1 engine: framework-free logic behind the interactive slides.
 *
 * Everything a slide *shows* (results, types, traces, truth tables, loop output) is produced here
 * by running real JavaScript, never typed by hand, so a slide can never disagree with the language.
 * src/test/day-1.test.ts re-checks every piece against the language itself.
 */

// ───────────────────────── values and formatting

export interface Operand {
  id: string;
  label: string;
  value: unknown;
}
const o = (label: string, value: unknown): Operand => ({ id: label, label, value });

export const OP = {
  n0: o("0", 0),
  n1: o("1", 1),
  n3: o("3", 3),
  n5: o("5", 5),
  s0: o('"0"', "0"),
  s1: o('"1"', "1"),
  s3: o('"3"', "3"),
  s5: o('"5"', "5"),
  mona: o('"mona"', "mona"),
  empty: o('""', ""),
  t: o("true", true),
  f: o("false", false),
  nul: o("null", null),
  und: o("undefined", undefined),
  nan: o("NaN", Number.NaN),
} as const;

/** Operands offered by the + / − / comparison labs. */
export const LAB_PALETTE: readonly Operand[] = [
  OP.n5,
  OP.n3,
  OP.s5,
  OP.s3,
  OP.mona,
  OP.t,
  OP.f,
  OP.nul,
  OP.und,
  OP.nan,
];

/** Operands for the comparison lab: includes "10" vs "9", where text order beats numeric order. */
export const CMP_PALETTE: readonly Operand[] = [
  OP.n5,
  OP.n3,
  o("10", 10),
  o('"10"', "10"),
  o('"9"', "9"),
  OP.s5,
  OP.t,
  OP.f,
  OP.nul,
  OP.und,
  OP.nan,
];

/** Operands in the == / === grid. */
export const EQ_PALETTE: readonly Operand[] = [
  OP.n0,
  OP.n1,
  OP.s0,
  OP.s1,
  OP.empty,
  OP.t,
  OP.f,
  OP.nul,
  OP.und,
];

/** A primitive as source code: strings in double quotes, -0 and bigint kept exact. */
export function lit(v: unknown): string {
  if (typeof v === "string") return JSON.stringify(v);
  if (typeof v === "bigint") return `${v}n`;
  if (typeof v === "symbol") return v.toString();
  if (Object.is(v, -0)) return "-0";
  return String(v);
}

/** What console.log prints for a primitive: strings without quotes. */
export function logText(v: unknown): string {
  return typeof v === "string" ? v : lit(v);
}

export function evalExpr(expr: string): unknown {
  return new Function(`return (${expr});`)();
}

// ───────────────────────── operators and the "X-ray" explanation

export type Op = "+" | "-" | "*" | "/" | "%" | "**" | "<" | ">" | "<=" | ">=" | "==" | "===";

/** The real JavaScript operator. Casts only silence TypeScript; the runtime semantics are JS's own. */
export function applyOp(op: Op, a: unknown, b: unknown): unknown {
  const x = a as number;
  const y = b as number;
  switch (op) {
    case "+":
      return x + y;
    case "-":
      return x - y;
    case "*":
      return x * y;
    case "/":
      return x / y;
    case "%":
      return x % y;
    case "**":
      return x ** y;
    case "<":
      return x < y;
    case ">":
      return x > y;
    case "<=":
      return x <= y;
    case ">=":
      return x >= y;
    case "==":
      return a == b;
    case "===":
      return a === b;
  }
}

export interface Conv {
  from: string;
  to: string;
}
export type Path =
  | "plus-concat"
  | "plus-add"
  | "numeric"
  | "rel-text"
  | "rel-number"
  | "eq-nullish"
  | "eq-same"
  | "eq-convert"
  | "strict-type"
  | "strict-same";

export interface Explained {
  result: unknown;
  type: string;
  path: Path;
  rule: string;
  convs: Conv[];
  /** Operands after JavaScript's conversions, ready to be shown as `after[0] op after[1]`. */
  after: [unknown, unknown];
}

function conv(fn: "Number" | "String", v: unknown): Conv {
  const out = fn === "Number" ? Number(v) : String(v);
  return { from: `${fn}(${lit(v)})`, to: lit(out) };
}

function toNumbers(a: unknown, b: unknown): { convs: Conv[]; after: [number, number] } {
  const convs: Conv[] = [];
  for (const v of [a, b]) if (typeof v !== "number") convs.push(conv("Number", v));
  return { convs, after: [Number(a), Number(b)] };
}

/** The loose-equality algorithm (primitives only), recording each conversion it performs. */
export function looseEquals(
  a: unknown,
  b: unknown,
  convs: Conv[] = [],
): { eq: boolean; path: Path; after: [unknown, unknown] } {
  const aNullish = a === null || a === undefined;
  const bNullish = b === null || b === undefined;
  if (aNullish || bNullish) return { eq: aNullish && bNullish, path: "eq-nullish", after: [a, b] };
  if (typeof a === typeof b) return { eq: a === b, path: "eq-same", after: [a, b] };
  if (typeof a === "boolean") {
    convs.push(conv("Number", a));
    return { ...looseEquals(Number(a), b, convs), path: "eq-convert" };
  }
  if (typeof b === "boolean") {
    convs.push(conv("Number", b));
    return { ...looseEquals(a, Number(b), convs), path: "eq-convert" };
  }
  if (typeof a === "number" && typeof b === "string") {
    convs.push(conv("Number", b));
    return { eq: a === Number(b), path: "eq-convert", after: [a, Number(b)] };
  }
  if (typeof a === "string" && typeof b === "number") {
    convs.push(conv("Number", a));
    return { eq: Number(a) === b, path: "eq-convert", after: [Number(a), b] };
  }
  return { eq: a == b, path: "eq-same", after: [a, b] };
}

export function explainOp(op: Op, a: unknown, b: unknown): Explained {
  const result = applyOp(op, a, b);
  const type = typeof result;
  if (op === "+") {
    if (typeof a === "string" || typeof b === "string") {
      const convs: Conv[] = [];
      const text = (v: unknown) => {
        if (typeof v === "string") return v;
        convs.push(conv("String", v));
        return String(v);
      };
      const x = text(a);
      const y = text(b);
      return {
        result,
        type,
        path: "plus-concat",
        rule: "A string is involved, so + joins text.",
        convs,
        after: [x, y],
      };
    }
    const { convs, after } = toNumbers(a, b);
    return {
      result,
      type,
      path: "plus-add",
      rule: "No string anywhere, so both sides become numbers and are added.",
      convs,
      after,
    };
  }
  if (op === "-" || op === "*" || op === "/" || op === "%" || op === "**") {
    const { convs, after } = toNumbers(a, b);
    return {
      result,
      type,
      path: "numeric",
      rule: "This operator only works on numbers, so both sides are converted to numbers.",
      convs,
      after,
    };
  }
  if (op === "<" || op === ">" || op === "<=" || op === ">=") {
    if (typeof a === "string" && typeof b === "string") {
      return {
        result,
        type,
        path: "rel-text",
        rule: "Two strings are compared as text, character by character.",
        convs: [],
        after: [a, b],
      };
    }
    const { convs, after } = toNumbers(a, b);
    return {
      result,
      type,
      path: "rel-number",
      rule: "Otherwise both sides become numbers first. Anything compared with NaN is false.",
      convs,
      after,
    };
  }
  if (op === "==") {
    const convs: Conv[] = [];
    const r = looseEquals(a, b, convs);
    const rule: Record<string, string> = {
      "eq-nullish": "null and undefined are equal to each other, and to nothing else.",
      "eq-same": "Same type: compared exactly like ===. (NaN is never equal to anything.)",
      "eq-convert": "Different types: JavaScript converts to numbers, then compares.",
    };
    return { result, type, path: r.path, rule: rule[r.path] ?? "", convs, after: r.after };
  }
  // ===
  if (typeof a !== typeof b) {
    return {
      result,
      type,
      path: "strict-type",
      rule: "Different types, so false at once. No conversion is tried.",
      convs: [],
      after: [a, b],
    };
  }
  return {
    result,
    type,
    path: "strict-same",
    rule:
      typeof a === "number" && Number.isNaN(a)
        ? "NaN is never equal to anything, not even itself."
        : "Same type: the values are compared.",
    convs: [],
    after: [a, b],
  };
}

// ───────────────────────── truthiness, Number() and typeof

export const truthy = (v: unknown): boolean => Boolean(v);

/** Values whose Number(...) conversion is shown on the conversion table. */
export const TONUMBER_VALUES: readonly Operand[] = [
  o('"5"', "5"),
  o('"5.3t"', "5.3t"),
  o('""', ""),
  o('"  42  "', "  42  "),
  o("true", true),
  o("false", false),
  o("null", null),
  o("undefined", undefined),
];

/** Values for the truthy / falsy sorting game. */
export const TRUTHY_VALUES: readonly Operand[] = [
  OP.n0,
  OP.n1,
  o("-1", -1),
  OP.empty,
  OP.s0,
  o('"hello"', "hello"),
  OP.f,
  OP.t,
  OP.nul,
  OP.und,
  OP.nan,
  o('" "', " "),
];

export interface TypeofItem {
  label: string;
  make: () => unknown;
  note: string;
}

/** The lecture's seven primitives plus Object, built lazily so SSR stays deterministic. */
export const TYPEOF_ITEMS: readonly TypeofItem[] = [
  { label: "42", make: () => 42, note: "Integers and decimals share one type." },
  { label: "2.5", make: () => 2.5, note: "Decimals are numbers too." },
  { label: '"hello"', make: () => "hello", note: "Text in quotes: ' ', \" \" or backticks." },
  { label: "true", make: () => true, note: "Only two values: true and false." },
  { label: "undefined", make: () => undefined, note: "A variable that has no value yet." },
  { label: "null", make: () => null, note: "A value that means empty on purpose." },
  { label: "10n", make: () => BigInt(10), note: "Whole numbers of any size. Self study." },
  { label: 'Symbol("id")', make: () => Symbol("id"), note: "A unique identity (ES6)." },
  { label: "{ }", make: () => ({}), note: "Object: the one non-primitive type." },
];

// ───────────────────────── naming

const RESERVED = new Set(
  (
    "break case catch class const continue debugger default delete do else enum export extends " +
    "false finally for function if import in instanceof new null return super switch this throw " +
    "true try typeof var void while with"
  ).split(" "),
);

export type NameProblem = "empty" | "digit-start" | "characters" | "reserved";

/** The lecture's naming rules (ASCII letters). Tests compare this against the real parser. */
export function checkName(name: string): { ok: true } | { ok: false; why: NameProblem } {
  if (name.length === 0) return { ok: false, why: "empty" };
  if (/^[0-9]/.test(name)) return { ok: false, why: "digit-start" };
  if (!/^[A-Za-z0-9_$]+$/.test(name)) return { ok: false, why: "characters" };
  if (RESERVED.has(name)) return { ok: false, why: "reserved" };
  return { ok: true };
}

export function words(text: string): string[] {
  return text
    .trim()
    .split(/[^A-Za-z0-9]+/)
    .filter(Boolean)
    .map((w) => w.toLowerCase());
}
const cap = (w: string) => w.charAt(0).toUpperCase() + w.slice(1);
export const toCamel = (t: string) =>
  words(t)
    .map((w, i) => (i === 0 ? w : cap(w)))
    .join("");
export const toPascal = (t: string) => words(t).map(cap).join("");
export const toSnake = (t: string) => words(t).join("_");
export const toKebab = (t: string) => words(t).join("-");

// ───────────────────────── short-circuit evaluation

export type Mark = "pass" | "stop" | "skipped" | "last";
export interface Short {
  result: unknown;
  marks: Mark[];
}

/** && returns the first falsy value, || the first truthy one, otherwise the last operand. */
export function shortCircuit(op: "&&" | "||", vals: readonly unknown[]): Short {
  const marks: Mark[] = vals.map(() => "skipped");
  for (let i = 0; i < vals.length; i++) {
    const v = vals[i];
    const isLast = i === vals.length - 1;
    const stops = op === "&&" ? !v : Boolean(v);
    if (stops) {
      marks[i] = "stop";
      return { result: v, marks };
    }
    marks[i] = isLast ? "last" : "pass";
    if (isLast) return { result: v, marks };
  }
  return { result: undefined, marks };
}

// ───────────────────────── tracing real programs

export interface DialogEvent {
  kind: "prompt" | "confirm" | "alert";
  message: string;
  answer?: string | null | boolean;
}

export interface TraceStep {
  /** 1-based line about to run; 0 means the program has finished. */
  line: number;
  vars: Record<string, unknown>;
  out: string[];
  page: string[];
  dialogs: DialogEvent[];
}

export interface RunOptions {
  prompts?: (string | null)[];
  confirms?: boolean[];
  maxSteps?: number;
}

export interface TraceResult {
  steps: TraceStep[];
  declLine: Record<string, number>;
  out: string[];
  page: string[];
  dialogs: DialogEvent[];
  error?: string;
}

/** Symbols, functions and objects cannot cross a Worker boundary; show them as text instead. */
function cloneable(vars: Record<string, unknown>): Record<string, unknown> {
  const safe: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(vars)) {
    safe[k] =
      typeof v === "symbol" || typeof v === "function" || (typeof v === "object" && v !== null)
        ? String(v)
        : v;
  }
  return safe;
}

/**
 * Runs `code` for real. A probe call is inserted before each listed line, recording the line about
 * to run, the watched variables and everything printed so far. Probes must go before whole
 * statements (never before else, case, } while or the body of a brace-less if).
 */
export function traceProgram(
  o: RunOptions & { code: string; probes?: number[]; watch?: string[] },
): TraceResult {
  const probes = o.probes ?? [];
  const watch = o.watch ?? [];
  const max = o.maxSteps ?? 600;
  const lines = o.code.split("\n");
  const steps: TraceStep[] = [];
  const out: string[] = [];
  const page: string[] = [];
  const dialogs: DialogEvent[] = [];
  const prompts = [...(o.prompts ?? [])];
  const confirms = [...(o.confirms ?? [])];

  const declLine: Record<string, number> = {};
  for (const name of watch) {
    const re = new RegExp(`\\bvar\\s+${name}\\b`);
    const idx = lines.findIndex((l) => re.test(l));
    declLine[name] = idx < 0 ? -1 : idx + 1;
  }

  // typeof-guarded reads: a student may delete a declaration while experimenting
  const probeCall = (line: number) =>
    `__t(${line}, () => ({ ${watch.map((w) => `${w}: typeof ${w} === "undefined" ? undefined : ${w}`).join(", ")} }));`;
  const program = lines
    .flatMap((l, i) => (probes.includes(i + 1) ? [probeCall(i + 1), l] : [l]))
    .concat([probeCall(0)])
    .join("\n");

  const __t = (line: number, snap: () => Record<string, unknown>) => {
    if (steps.length >= max) throw new Error("Too many steps");
    steps.push({
      line,
      vars: cloneable(snap()),
      out: [...out],
      page: [...page],
      dialogs: [...dialogs],
    });
  };
  const fake = {
    console: { log: (...a: unknown[]) => void out.push(a.map(logText).join(" ")) },
    prompt: (message?: string) => {
      const answer = prompts.length ? (prompts.shift() as string | null) : null;
      dialogs.push({ kind: "prompt", message: String(message ?? ""), answer });
      return answer;
    },
    confirm: (message?: string) => {
      const answer = confirms.length ? (confirms.shift() as boolean) : true;
      dialogs.push({ kind: "confirm", message: String(message ?? ""), answer });
      return answer;
    },
    alert: (message?: unknown) => {
      dialogs.push({ kind: "alert", message: String(message ?? "") });
    },
    document: {
      writeln: (s: string) => void page.push(String(s)),
      write: (s: string) => void page.push(String(s)),
    },
  };

  let error: string | undefined;
  try {
    new Function("__t", "console", "prompt", "alert", "confirm", "document", program)(
      __t,
      fake.console,
      fake.prompt,
      fake.alert,
      fake.confirm,
      fake.document,
    );
  } catch (e) {
    const err = e as Error;
    error = `Uncaught ${err.name}: ${err.message}`;
  }
  return { steps, declLine, out, page, dialogs, ...(error ? { error } : {}) };
}

/** Runs a program with no probes and returns what it printed. */
export function runProgram(code: string, o: RunOptions = {}): TraceResult {
  return traceProgram({ code, ...o });
}

// ───────────────────────── loops (mirrors the real loops; tests run the real code)

export type LoopKind = "for" | "while" | "do";
export interface LoopEvent {
  phase: "init" | "check" | "body" | "update" | "skip" | "break" | "exit";
  i: number;
  cond?: boolean;
  out?: string;
}

export function loopCode(o: {
  kind: LoopKind;
  start: number;
  limit: number;
  skipAt?: number;
  breakAt?: number;
}): string {
  if (o.kind === "for") {
    const extra = [
      o.skipAt !== undefined ? `    if (i == ${o.skipAt}) continue;` : "",
      o.breakAt !== undefined ? `    if (i == ${o.breakAt}) break;` : "",
    ].filter(Boolean);
    return [
      `for (var i = ${o.start}; i < ${o.limit}; i++) {`,
      ...extra,
      "    console.log(i);",
      "}",
    ].join("\n");
  }
  if (o.kind === "while") {
    return [
      `var i = ${o.start};`,
      `while (i < ${o.limit}) {`,
      "    console.log(i);",
      "    i++;",
      "}",
    ].join("\n");
  }
  return [
    `var i = ${o.start};`,
    "do {",
    "    console.log(i);",
    "    i++;",
    `} while (i < ${o.limit});`,
  ].join("\n");
}

export function loopEvents(o: {
  kind: LoopKind;
  start: number;
  limit: number;
  skipAt?: number;
  breakAt?: number;
}): { events: LoopEvent[]; output: string[] } {
  const events: LoopEvent[] = [];
  const output: string[] = [];
  let i = o.start;
  events.push({ phase: "init", i });
  let first = true;
  for (let guard = 0; guard < 200; guard++) {
    const skipCheck = o.kind === "do" && first;
    first = false;
    if (!skipCheck) {
      const cond = i < o.limit;
      events.push({ phase: "check", i, cond });
      if (!cond) {
        events.push({ phase: "exit", i });
        break;
      }
    }
    if (o.kind === "for" && o.skipAt !== undefined && i === o.skipAt) {
      events.push({ phase: "skip", i });
      i++;
      events.push({ phase: "update", i });
      continue;
    }
    if (o.kind === "for" && o.breakAt !== undefined && i === o.breakAt) {
      events.push({ phase: "break", i });
      break;
    }
    output.push(String(i));
    events.push({ phase: "body", i, out: String(i) });
    i++;
    events.push({ phase: "update", i });
  }
  return { events, output };
}

// ───────────────────────── left-to-right evaluation and assignment

export interface FoldStep {
  expr: string;
  value: unknown;
}

/** a + b + c + ... evaluated left to right, one step per +, exactly as JavaScript does. */
export function foldPlus(vals: readonly unknown[]): { steps: FoldStep[]; result: unknown } {
  const steps: FoldStep[] = [];
  let acc = vals[0];
  for (let i = 1; i < vals.length; i++) {
    const next = vals[i];
    const value = (acc as number) + (next as number);
    steps.push({ expr: `${lit(acc)} + ${lit(next)}`, value });
    acc = value;
  }
  return { steps, result: acc };
}

export type AssignOp = "=" | "+=" | "-=" | "*=" | "/=" | "%=" | "**=" | "++" | "--";

/** The new value of x after `x <op> operand` (or x++ / x--). */
export function applyAssign(op: AssignOp, x: number, operand: number): number {
  switch (op) {
    case "=":
      return operand;
    case "+=":
      return x + operand;
    case "-=":
      return x - operand;
    case "*=":
      return x * operand;
    case "/=":
      return x / operand;
    case "%=":
      return x % operand;
    case "**=":
      return x ** operand;
    case "++":
      return x + 1;
    case "--":
      return x - 1;
  }
}
