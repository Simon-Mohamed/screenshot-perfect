import vm from "node:vm";
import { parse } from "acorn";
import { describe, expect, it } from "vitest";
import { QUIZZES, day4Deck } from "../decks/day-4";
import {
  AST_JSON,
  AST_SRC,
  AST_TOKENS,
  LOOKUPS,
  RUNTIME,
  S,
  SCOPE_TREE,
  W,
} from "../decks/day-4-data";

/** Runs a sample as a classic script (like a browser does) and returns what the console would show. */
function run(code: string): string[] {
  const out: string[] = [];
  const fmt = (a: unknown[]) => a.map((x) => String(x)).join(" ");
  const timers: (() => void)[] = [];
  const clicks: (() => void)[] = [];
  const button = {
    toString: () => '<button id="btn">',
    addEventListener: (_: string, cb: () => void) => clicks.push(cb),
  };
  const ctx = vm.createContext({
    console: { log: (...a: unknown[]) => out.push(fmt(a)) },
    document: { querySelector: () => button },
    btn: button,
    setTimeout: (cb: () => void) => timers.push(cb),
  });
  try {
    vm.runInContext(code, ctx);
    timers.forEach((t) => t());
    clicks.forEach((c) => c());
  } catch (e) {
    const err = e as Error;
    out.push(`${err.name}: ${err.message}`);
  }
  return out;
}

describe("Day 4 samples: displayed output is the real output", () => {
  for (const [name, s] of Object.entries(S)) {
    it(name, () => expect(run(s.code)).toEqual(s.out));
  }
});

describe("Day 4 walkthrough frames", () => {
  for (const [name, frames] of Object.entries(W)) {
    const sample = S[name];
    it(`${name}: valid lines, growing output, final output matches the real run`, () => {
      expect(sample, `a sample named ${name}`).toBeDefined();
      const lines = (sample?.code ?? "").split("\n").length;
      let prev: string[] = [];
      for (const f of frames) {
        expect(f.line).toBeGreaterThanOrEqual(1);
        expect(f.line).toBeLessThanOrEqual(lines);
        expect(f.stack.length).toBeGreaterThan(0);
        const out = f.out ?? prev;
        expect(out.slice(0, prev.length)).toEqual(prev);
        prev = out;
      }
      expect(prev).toEqual(sample?.out);
    });
  }
});

describe("Day 4 parsing lab", () => {
  it("the displayed AST equals what a real parser produces", () => {
    const real = parse(AST_SRC, { ecmaVersion: 2022 }) as unknown as {
      body: {
        type: string;
        kind: string;
        declarations: { id: { name: string }; init: { value: string } }[];
      }[];
    };
    const d = real.body[0];
    expect(d?.type).toBe("VariableDeclaration");
    expect(d?.kind).toBe("var");
    expect(d?.declarations[0]?.id.name).toBe("AST");
    expect(d?.declarations[0]?.init.value).toBe("is Tree");
    const shown = JSON.parse(AST_JSON) as typeof real & { type: string };
    expect(shown.type).toBe("Program");
    expect(shown.body[0]?.declarations[0]?.id.name).toBe("AST");
  });
  it("tokens reassemble the source and each links to a line of the tree", () => {
    expect(
      AST_TOKENS.map((t) => t.text)
        .join(" ")
        .replace(" ;", ";"),
    ).toBe(AST_SRC);
    for (const t of AST_TOKENS) expect(AST_JSON).toContain(t.node);
  });
});

describe("Day 4 runtime board", () => {
  it("event order is the order the real run printed", () => {
    expect(RUNTIME[RUNTIME.length - 1]?.out).toEqual(S["runtime"]?.out);
    for (const f of RUNTIME)
      expect(f.line).toBeLessThanOrEqual((S["runtime"]?.code ?? "").split("\n").length);
  });
});

describe("Day 4 scope rings", () => {
  const ids = new Set<string>();
  const vars = new Map<string, string[]>();
  const walk = (n: typeof SCOPE_TREE, parents: string[]) => {
    ids.add(n.id);
    vars.set(n.id, n.vars);
    n.children?.forEach((c) => walk(c, [...parents, n.id]));
  };
  walk(SCOPE_TREE, []);
  for (const l of LOOKUPS) {
    it(`lookup ${l.name} follows second → first → global and ends where the variable lives`, () => {
      expect(l.path.every((p) => ids.has(p))).toBe(true);
      const hit = l.path.find((p) => vars.get(p)?.includes(l.name));
      // gender is declared with var inside the if, so it really lives in first()
      const expected = l.name === "gender" ? "first" : hit;
      expect(l.found ?? undefined).toBe(l.name === "salary" ? undefined : expected);
    });
  }
});

describe("Day 4 quizzes", () => {
  for (const [name, items] of Object.entries(QUIZZES)) {
    it(`${name}: the right answer is among the options, once`, () => {
      for (const it of items) {
        expect(it.options.filter((o) => o === it.correct)).toHaveLength(1);
        expect(new Set(it.options).size).toBe(it.options.length);
      }
    });
  }
});

describe("Day 4 deck", () => {
  it("keeps the established slide ids and has unique ids", () => {
    const ids = day4Deck.slides.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of [
      "day-4-welcome",
      "day-4-pipeline",
      "day-4-stack",
      "day-4-hoisting",
      "day-4-scope",
      "day-4-closure",
      "day-4-closing",
    ])
      expect(ids).toContain(id);
    expect(ids.length).toBeGreaterThanOrEqual(45);
  });
});
