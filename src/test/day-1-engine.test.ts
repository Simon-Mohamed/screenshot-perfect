import { describe, expect, it } from "vitest";
import {
  EQ_PALETTE,
  LAB_PALETTE,
  TONUMBER_VALUES,
  TRUTHY_VALUES,
  TYPEOF_ITEMS,
  applyOp,
  checkName,
  evalExpr,
  explainOp,
  lit,
  logText,
  loopCode,
  loopEvents,
  looseEquals,
  runProgram,
  shortCircuit,
  toCamel,
  toKebab,
  toPascal,
  toSnake,
  traceProgram,
  type Op,
} from "../decks/day-1-engine";

const same = (a: unknown, b: unknown) => Object.is(a, b);
const ARITH: Op[] = ["+", "-", "*", "/", "%", "**"];
const REL: Op[] = ["<", ">", "<=", ">="];
const EQ: Op[] = ["==", "==="];

describe("operators use real JavaScript semantics", () => {
  const pairs = LAB_PALETTE.flatMap((a) => LAB_PALETTE.map((b) => [a, b] as const));

  it.each([...ARITH, ...REL, ...EQ])("explainOp(%s) result equals the real operator", (op) => {
    for (const [a, b] of pairs) {
      const real = evalExpr(`${a.label} ${op} ${b.label}`);
      const x = explainOp(op, a.value, b.value);
      expect(same(x.result, real), `${a.label} ${op} ${b.label}`).toBe(true);
      expect(x.type).toBe(typeof real);
    }
  });

  it("the converted operands reproduce the result (arithmetic and relational)", () => {
    for (const op of [...ARITH, ...REL]) {
      for (const [a, b] of pairs) {
        const x = explainOp(op, a.value, b.value);
        if (x.path === "rel-text") continue;
        expect(
          same(applyOp(op, x.after[0], x.after[1]), x.result),
          `${a.label} ${op} ${b.label}`,
        ).toBe(true);
      }
    }
  });

  it("the + rule: a string anywhere means concatenation", () => {
    for (const [a, b] of pairs) {
      const x = explainOp("+", a.value, b.value);
      const hasString = typeof a.value === "string" || typeof b.value === "string";
      expect(x.path).toBe(hasString ? "plus-concat" : "plus-add");
      expect(typeof x.result).toBe(hasString ? "string" : "number");
    }
  });

  it("the − rule: always numbers", () => {
    for (const [a, b] of pairs)
      expect(typeof explainOp("-", a.value, b.value).result).toBe("number");
  });

  it("loose equality algorithm matches == for every pair (including NaN)", () => {
    const all = [...LAB_PALETTE, ...EQ_PALETTE];
    for (const a of all)
      for (const b of all) {
        const mine = looseEquals(a.value, b.value).eq;
        expect(mine, `${a.label} == ${b.label}`).toBe(evalExpr(`${a.label} == ${b.label}`));
      }
  });

  it("=== is never true across different types", () => {
    for (const a of EQ_PALETTE)
      for (const b of EQ_PALETTE) {
        const x = explainOp("===", a.value, b.value);
        if (typeof a.value !== typeof b.value) expect(x.result).toBe(false);
      }
  });

  it("lit / logText format primitives like the console", () => {
    expect(lit("5")).toBe('"5"');
    expect(logText("5")).toBe("5");
    expect(lit(null)).toBe("null");
    expect(lit(-0)).toBe("-0");
    expect(lit(BigInt(10))).toBe("10n");
    expect(logText(Number.NaN)).toBe("NaN");
  });
});

describe("conversion tables", () => {
  it("Number() conversions are real", () => {
    const got = TONUMBER_VALUES.map((v) => `${v.label}=${String(Number(v.value))}`);
    expect(got).toEqual([
      '"5"=5',
      '"5.3t"=NaN',
      '""=0',
      '"  42  "=42',
      "true=1",
      "false=0",
      "null=0",
      "undefined=NaN",
    ]);
  });

  it("truthy sorter values: the surprises are really surprising", () => {
    const falsy = TRUTHY_VALUES.filter((v) => !v.value).map((v) => v.label);
    expect(falsy).toEqual(["0", '""', "false", "null", "undefined", "NaN"]);
    const truthy = TRUTHY_VALUES.filter((v) => v.value).map((v) => v.label);
    expect(truthy).toEqual(["1", "-1", '"0"', '"hello"', "true", '" "']);
  });

  it("typeof explorer matches the language, including the null quirk", () => {
    const got = Object.fromEntries(TYPEOF_ITEMS.map((i) => [i.label, typeof i.make()]));
    expect(got).toEqual({
      "42": "number",
      "2.5": "number",
      '"hello"': "string",
      true: "boolean",
      undefined: "undefined",
      null: "object",
      "10n": "bigint",
      'Symbol("id")': "symbol",
      "{ }": "object",
    });
  });
});

describe("naming rules", () => {
  const candidates = [
    "userName",
    "2ndPlace",
    "$price",
    "_count",
    "my-name",
    "var",
    "Age",
    "age",
    "first name",
    "total2",
    "class",
    "",
    "if",
    "null",
    "return",
    "x1",
    "$",
    "_",
    "a.b",
    "price€",
    "enum",
  ];
  it.each(candidates)("checkName agrees with the real parser: %j", (name) => {
    let parses = true;
    try {
      new Function(`var ${name};`);
    } catch {
      parses = false;
    }
    expect(checkName(name).ok).toBe(parses);
  });

  it("converters", () => {
    expect(toCamel("name of first student")).toBe("nameOfFirstStudent");
    expect(toPascal("name of first student")).toBe("NameOfFirstStudent");
    expect(toSnake("name of first student")).toBe("name_of_first_student");
    expect(toKebab("name of first student")).toBe("name-of-first-student");
    expect(checkName(toKebab("name of first student")).ok).toBe(false);
    for (const f of [toCamel, toPascal, toSnake])
      expect(checkName(f("total price 2")).ok).toBe(true);
  });
});

describe("short-circuit", () => {
  const vals = [0, 1, "", "hi", null, undefined, Number.NaN, true, false];
  it("matches the real && and || for every 3-operand combination", () => {
    for (const op of ["&&", "||"] as const)
      for (const a of vals)
        for (const b of vals)
          for (const c of vals) {
            const real = evalExpr([a, b, c].map(lit).join(` ${op} `));
            expect(
              same(shortCircuit(op, [a, b, c]).result, real),
              `${op} ${lit(a)} ${lit(b)} ${lit(c)}`,
            ).toBe(true);
          }
  });
  it("the lecture's two examples", () => {
    expect(shortCircuit("&&", [5, undefined, 2]).result).toBe(undefined);
    expect(shortCircuit("||", [0, null, 2]).result).toBe(2);
    expect(shortCircuit("&&", [5, undefined, 2]).marks).toEqual(["pass", "stop", "skipped"]);
  });
});

describe("tracer", () => {
  it("records real variable values before each probed line", () => {
    const code = "var x;\nx = 10;\nvar y = x * 2;\nconsole.log(y);";
    const t = traceProgram({ code, probes: [1, 2, 3, 4], watch: ["x", "y"] });
    expect(t.error).toBeUndefined();
    expect(t.steps.map((s) => s.line)).toEqual([1, 2, 3, 4, 0]);
    expect(t.steps.map((s) => s.vars["x"])).toEqual([undefined, undefined, 10, 10, 10]);
    expect(t.steps.at(-1)?.vars["y"]).toBe(20);
    expect(t.out).toEqual(["20"]);
    expect(t.declLine).toEqual({ x: 1, y: 3 });
  });

  it("captures prompt, confirm, alert and document output", () => {
    const t = runProgram(
      'var n = prompt("Age?");\nvar ok = confirm("Sure?");\nalert("hi " + n);\ndocument.writeln("<b>" + ok + "</b>");',
      { prompts: ["25"], confirms: [false] },
    );
    expect(t.dialogs).toEqual([
      { kind: "prompt", message: "Age?", answer: "25" },
      { kind: "confirm", message: "Sure?", answer: false },
      { kind: "alert", message: "hi 25" },
    ]);
    expect(t.page).toEqual(["<b>false</b>"]);
  });

  it("reports runtime errors like the console and stops runaway programs", () => {
    expect(runProgram("console.log(nope);").error).toBe(
      "Uncaught ReferenceError: nope is not defined",
    );
    const loop = traceProgram({
      code: "var i = 0;\nwhile (true) {\n i++;\n}",
      probes: [3],
      watch: ["i"],
      maxSteps: 50,
    });
    expect(loop.error).toContain("Too many steps");
  });
});

describe("loops", () => {
  const cases = [
    { kind: "for", start: 0, limit: 10, skipAt: 5 },
    { kind: "for", start: 0, limit: 10, breakAt: 4 },
    { kind: "for", start: 3, limit: 6 },
    { kind: "for", start: 8, limit: 3 },
    { kind: "while", start: 0, limit: 10 },
    { kind: "while", start: 10, limit: 10 },
    { kind: "do", start: 0, limit: 10 },
    { kind: "do", start: 10, limit: 10 },
    { kind: "do", start: 12, limit: 10 },
  ] as const;
  it.each(cases.map((c) => [JSON.stringify(c), c] as const))(
    "%s: simulation equals the real loop",
    (_n, c) => {
      const real = runProgram(loopCode(c)).out;
      expect(loopEvents(c).output).toEqual(real);
    },
  );
});

import { applyAssign, CMP_PALETTE, foldPlus } from "../decks/day-1-engine";

describe("foldPlus, applyAssign and CMP_PALETTE", () => {
  it("folds + left to right like JavaScript", () => {
    for (const vals of [
      [1, 2, "3"],
      ["1", 2, 3],
      [true, 1, "1"],
    ]) {
      const real = new Function("a", "b", "c", "return a + b + c")(...vals) as unknown;
      expect(foldPlus(vals).result).toBe(real);
    }
  });
  it("applies assignment operators like JavaScript", () => {
    expect(applyAssign("+=", 10, 3)).toBe(13);
    expect(applyAssign("**=", 3, 2)).toBe(9);
    expect(applyAssign("%=", 10, 3)).toBe(1);
    expect(applyAssign("++", 4, 0)).toBe(5);
    expect(applyAssign("--", 4, 0)).toBe(3);
  });
  it("offers the text-order pair", () => {
    expect(CMP_PALETTE.map((p) => p.id)).toEqual(expect.arrayContaining(['"10"', '"9"']));
  });
});
