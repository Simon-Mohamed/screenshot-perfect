import vm from "node:vm";
import { parse, tokenizer } from "acorn";
import { describe, expect, it } from "vitest";
import { QUIZZES, day4Deck } from "../decks/day-4";
import { AST_NODES, AST_SRC, AST_TOKENS, S, W, type MFrame } from "../decks/day-4-data";
import { RUNTIME, TIMELINES } from "../decks/day-4-flow";
import { SCENES, chainOf, type SBox } from "../decks/day-4-scope";

/** Runs a sample as a classic script (like a browser does) and returns what the console would show. */
function run(code: string, button = false): string[] {
  const out: string[] = [];
  const timers: (() => void)[] = [];
  const clicks: (() => void)[] = [];
  const btn = { addEventListener: (_: string, cb: () => void) => clicks.push(cb) };
  const ctx = vm.createContext({
    console: { log: (...a: unknown[]) => out.push(a.map((x) => String(x)).join(" ")) },
    document: { querySelector: () => (button ? btn : null) },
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

const lineCount = (code: string) => code.split("\n").length;

describe("samples: the displayed output is the real output", () => {
  for (const [name, s] of Object.entries(S)) {
    it(name, () => expect(run(s.code, s.button ?? false)).toEqual(s.out));
  }
});

describe("walkthrough frames", () => {
  for (const [name, frames] of Object.entries(W)) {
    const sample = S[name];
    it(`${name}: valid lines, growing output, final output matches the real run`, () => {
      expect(sample, `a sample named ${name}`).toBeDefined();
      const n = lineCount(sample?.code ?? "");
      let prev: string[] = [];
      for (const f of frames) {
        expect(f.line).toBeGreaterThanOrEqual(1);
        expect(f.line).toBeLessThanOrEqual(n);
        for (const h of f.hot ?? []) expect(h).toBeLessThanOrEqual(n);
        const out = f.out ?? prev;
        expect(out.slice(0, prev.length)).toEqual(prev);
        prev = out;
      }
      expect(prev).toEqual(sample?.out);
    });
  }

  type Decl = { n: string; st: string };
  /** The creation phase of the global context, derived from the real syntax tree. */
  const declared = (code: string): Decl[] => {
    const ast = parse(code, { ecmaVersion: 2022 }) as unknown as {
      body: {
        type: string;
        kind?: string;
        id?: { name: string };
        declarations?: { id: { name: string } }[];
      }[];
    };
    const out: Decl[] = [];
    for (const node of ast.body) {
      if (node.type === "FunctionDeclaration" && node.id) out.push({ n: node.id.name, st: "fn" });
      if (node.type === "VariableDeclaration")
        for (const d of node.declarations ?? [])
          out.push({ n: d.id.name, st: node.kind === "var" ? "undef" : "tdz" });
    }
    return out.sort((a, b) => a.n.localeCompare(b.n));
  };
  for (const name of [
    "phaseDemo",
    "ec1",
    "ec2",
    "hoistMix",
    "hoistVar",
    "tdz",
    "tdzConst",
    "fnDecl",
    "fnVar",
    "fnLet",
  ]) {
    it(`${name}: the last creation-phase frame matches the real top-level declarations`, () => {
      const frames = (W[name] ?? []) as MFrame[];
      const creation = frames.filter((f) => f.stack.length === 1 && f.stack[0]?.ph === "creation");
      const last = creation[creation.length - 1];
      const got = (last?.stack[0]?.vars ?? [])
        .map((v) => ({ n: v.n, st: v.st ?? "val" }))
        .sort((a, b) => a.n.localeCompare(b.n));
      expect(got).toEqual(declared(S[name]?.code ?? ""));
    });
  }
  it("creation frames always come before execution frames of the same context", () => {
    for (const name of ["phaseDemo", "ec1", "hoistMix"]) {
      const g = (W[name] ?? []).map((f) => f.stack[f.stack.length - 1]?.ph);
      const firstExec = g.indexOf("execution");
      expect(g.slice(0, firstExec).every((p) => p === "creation")).toBe(true);
      expect(g.slice(firstExec).includes("creation")).toBe(false);
    }
  });
});

describe("parsing lab", () => {
  it("tokens equal a real tokenizer's tokens", () => {
    const real = [...tokenizer(AST_SRC, { ecmaVersion: 2022 })].map((t) =>
      AST_SRC.slice(t.start, t.end),
    );
    expect(real).toEqual(AST_TOKENS.map((t) => t.text));
  });
  it("tree nodes and their parents equal a real parse", () => {
    const real = parse(AST_SRC, { ecmaVersion: 2022 }) as unknown as {
      type: string;
      body: {
        type: string;
        kind: string;
        declarations: {
          type: string;
          id: { type: string; name: string };
          init: { type: string; value: string };
        }[];
      }[];
    };
    const decl = real.body[0];
    const dr = decl?.declarations[0];
    expect(AST_NODES.map((n) => n.label)).toEqual([
      real.type,
      decl?.type,
      dr?.type,
      dr?.id.type,
      dr?.init.type,
    ]);
    expect(decl?.kind).toBe("var");
    expect(dr?.id.name).toBe("AST");
    expect(dr?.init.value).toBe("is Tree");
    const byId = new Map(AST_NODES.map((n) => [n.id, n.label]));
    expect(AST_NODES.map((n) => (n.parent ? byId.get(n.parent) : null))).toEqual([
      null,
      real.type,
      decl?.type,
      dr?.type,
      dr?.type,
    ]);
    for (const n of AST_NODES) for (const t of n.tokens) expect(AST_TOKENS[t]).toBeDefined();
  });
});

describe("syntax vs runtime error timelines", () => {
  it("syntax: the file really fails to parse; runtime: it really parses", () => {
    expect(() => parse(S["parseError"]?.code ?? "", { ecmaVersion: 2022 })).toThrow();
    expect(() => parse(S["runtimeError"]?.code ?? "", { ecmaVersion: 2022 })).not.toThrow();
  });
  for (const [k, t] of Object.entries(TIMELINES)) {
    it(`${k}: final output equals the real run, output only grows`, () => {
      const sample = S[t.sample];
      let prev: string[] = [];
      for (const s of t.steps) {
        expect(s.out.slice(0, prev.length)).toEqual(prev);
        prev = s.out;
        expect(s.st).toHaveLength(t.stmts.length);
      }
      expect(prev).toEqual(sample?.out);
    });
  }
  it("syntax: nothing is printed before the error; runtime: statements before the error ran", () => {
    expect(
      TIMELINES.syntax.steps.every((s) => s.out.every((l) => l.startsWith("SyntaxError"))),
    ).toBe(true);
    const last = TIMELINES.runtime.steps[TIMELINES.runtime.steps.length - 1];
    expect(last?.st).toEqual(["ran", "ran", "ran", "bad", "skipped"]);
  });
});

describe("runtime board", () => {
  it("lines are valid and the printed order is the real order", () => {
    const code = S["runtimeAsync"]?.code ?? "";
    for (const f of RUNTIME) expect(f.line).toBeLessThanOrEqual(lineCount(code));
    expect(RUNTIME[RUNTIME.length - 1]?.out).toEqual(S["runtimeAsync"]?.out);
    let prev: string[] = [];
    for (const f of RUNTIME) {
      expect(f.out.slice(0, prev.length)).toEqual(prev);
      prev = f.out;
    }
  });
  it("a callback only reaches the stack when the stack was empty (event loop rule)", () => {
    RUNTIME.forEach((f, i) => {
      const before = RUNTIME[i - 1];
      if (f.edge.includes("push") && before) expect(before.stack).toEqual([]);
    });
  });
});

describe("scope scenes", () => {
  const holds = (b: SBox, name: string): boolean => b.vars.some((v) => v.n === name);
  const find = (b: SBox, id: string): SBox | undefined =>
    b.id === id ? b : b.kids?.map((k) => find(k, id)).find(Boolean);
  for (const [name, cfg] of Object.entries(SCENES)) {
    it(`${name}: valid lines, probes follow the lexical chain, outputs match the real run`, () => {
      const sample = S[cfg.sample];
      let prev: string[] = [];
      let sawOut = false;
      for (const f of cfg.frames) {
        expect(f.line).toBeLessThanOrEqual(lineCount(sample?.code ?? ""));
        if (f.out) {
          sawOut = true;
          expect(f.out.slice(0, prev.length)).toEqual(prev);
          prev = f.out;
        }
        if (f.probe && f.current) {
          const chain = chainOf(cfg.tree, f.current);
          const idx = f.probe.found ? chain.indexOf(f.probe.found) : chain.length - 1;
          expect(f.probe.path).toEqual(chain.slice(0, idx + 1));
          const owners = chain.filter((id) => {
            const box = find(cfg.tree, id);
            return box ? holds(box, f.probe?.name ?? "") : false;
          });
          expect(owners[0] ?? null).toBe(f.probe.found);
          if (f.probe.found === null)
            expect(prev[prev.length - 1]).toBe(`ReferenceError: ${f.probe.name} is not defined`);
        }
        if (f.stack)
          expect(
            f.stack[0]?.startsWith(f.current === "global" ? "Global" : (f.current ?? "")),
          ).toBe(true);
      }
      if (sawOut) expect(prev).toEqual(sample?.out);
    });
  }
});

describe("quizzes", () => {
  for (const [name, items] of Object.entries(QUIZZES)) {
    it(`${name}: the right answer is among the options, once`, () => {
      for (const it of items) {
        expect(it.options.filter((o) => o === it.correct)).toHaveLength(1);
        expect(new Set(it.options).size).toBe(it.options.length);
        expect(it.code.split("\n").length).toBeLessThanOrEqual(11);
      }
    });
  }
});

describe("deck", () => {
  it("is shown as Day 5, keeps stable ids, and has no terminology agenda slide", () => {
    expect(day4Deck.displayDay).toBe(5);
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
    expect(ids).not.toContain("day-4-agenda");
    expect(ids[1]).toBe("day-4-part-engine");
  });
  it("follows the teaching order", () => {
    const ids = day4Deck.slides.map((s) => s.id);
    const order = [
      "part-engine",
      "part-pipeline",
      "parse-lab",
      "errors",
      "compile",
      "hot",
      "part-anatomy",
      "part-ec",
      "ec-phases",
      "stack",
      "part-runtime",
      "part-inside",
      "part-scope",
      "scope-chain",
      "shadow",
      "part-hoist",
      "part-closure",
      "recap",
    ];
    const pos = order.map((o) => ids.indexOf(`day-4-${o}`));
    expect(pos.every((p) => p >= 0)).toBe(true);
    expect([...pos].sort((a, b) => a - b)).toEqual(pos);
  });
});
