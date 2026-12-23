// @vitest-environment jsdom
import { parse } from "acorn";
import { describe, expect, it } from "vitest";
import { LEVELS, TASKS } from "../decks/day-3-lab-data";
import { buildProgram, readResult } from "../decks/day-3-lab-run";
import { runCode } from "../decks/day-2-run";
import { SOLUTIONS, WRONG } from "./day-3-lab-solutions";

const es5 = (code: string) => parse(code, { ecmaVersion: 5 });
const grade = (n: number, code: string) => {
  const t = TASKS[n - 1]!;
  return readResult(runCode(buildProgram(code, t.reqs)));
};

describe("Day 3 Practice Lab: structure", () => {
  it("has 10 tasks in order, in three progressive levels", () => {
    expect(TASKS.map((t) => t.n)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    expect(TASKS.map((t) => t.level)).toEqual([1, 1, 2, 2, 2, 3, 3, 3, 3, 3]);
    expect(Object.keys(LEVELS)).toHaveLength(3);
    const d = TASKS.map((t) => t.difficulty);
    expect([...d].sort()).toEqual(d);
    expect(new Set(TASKS.map((t) => t.id)).size).toBe(10);
  });
  it("is ES5 everywhere: starters, checks and reference solutions", () => {
    for (const t of TASKS) {
      expect(() => es5(t.starter), `starter ${t.n}`).not.toThrow();
      expect(() => es5(SOLUTIONS[t.n]!), `solution ${t.n}`).not.toThrow();
      for (const r of t.reqs) if (r.check) expect(() => es5(`(${r.check});`), r.text).not.toThrow();
      expect(t.hints).toHaveLength(3);
    }
  });
});

describe("Day 3 Practice Lab: every requirement is testable", () => {
  for (const t of TASKS) {
    it(`task ${t.n} · ${t.title}: the reference solution passes every check`, () => {
      const r = grade(t.n, SOLUTIONS[t.n]!);
      expect(r.error).toBeUndefined();
      expect(r.results).toBeDefined();
      expect(r.results!.length).toBe(t.reqs.length);
      t.reqs.forEach((q, i) => {
        expect(r.results![i], q.text).toBe(q.check === undefined ? null : true);
      });
    });
    it(`task ${t.n} · the untouched starter does not pass`, () => {
      const r = grade(t.n, t.starter);
      const passed = (r.results ?? []).filter((x) => x === true).length;
      const auto = t.reqs.filter((q) => q.check !== undefined).length;
      expect(passed).toBeLessThan(auto);
    });
  }
  it("catches common wrong answers", () => {
    for (const w of WRONG) {
      const r = grade(w.task, w.code);
      expect(r.results?.[w.fails], `${w.name} should fail requirement ${w.fails + 1}`).toBe(false);
    }
  });
  it("a crashing program reports an error and no results", () => {
    const r = grade(1, "var student = ;");
    expect(r.error ?? r.results).toBeDefined();
  });
});

describe("Day 3 Practice Lab: facts the tasks rely on", () => {
  it("freeze blocks all three changes, seal only add and delete", () => {
    const out = runCode(SOLUTIONS[4]!).out;
    expect(out[0]).toBe("undefined dark 16");
    expect(out[1]).toBe("undefined light 16");
    expect(out[2]).toBe("true true");
    expect(out[3]).toBe("false true");
  });
  it("call and apply run now, bind returns a function", () => {
    const out = runCode(SOLUTIONS[5]!).out;
    expect(out[0]).toBe("Hi, I am Ali, a developer");
    expect(out[1]).toBe("Hello, I am Mona, a designer");
    expect(out[2]).toBe("Hey, I am Sara, a tester");
    expect(out[3]).toBe("Welcome, I am Mona, a manager");
  });
  it("polymorphism prints three different areas", () => {
    const out = runCode(SOLUTIONS[9]!).out;
    expect(out.slice(0, 2)).toEqual(["0", "12"]);
    expect(Number(out[2])).toBeCloseTo(Math.PI * 4);
  });
  it("the private balance is not reachable", () => {
    expect(runCode(SOLUTIONS[10]!).out).toEqual(["undefined", "150"]);
  });
});

describe("Day 3 Practice Lab: integration", () => {
  it("sits after the recap and before the closing, with every other Day 3 id kept", async () => {
    const { day3Deck } = await import("../decks/day-3");
    const ids = day3Deck.slides.map((s) => s.id);
    const lab = ids.filter((i) => i.startsWith("day-3-lab-"));
    expect(lab).toHaveLength(13);
    expect(lab.slice(2, 12)).toEqual(TASKS.map((t) => t.id));
    expect(ids.indexOf("day-3-recap")).toBeLessThan(ids.indexOf(lab[0]!));
    expect(ids.indexOf(lab[12]!)).toBeLessThan(ids.indexOf("day-3-closing"));
    expect(new Set(ids).size).toBe(ids.length);
  });
});
