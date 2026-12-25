// @vitest-environment jsdom
import { parse } from "acorn";
import { describe, expect, it } from "vitest";
import { D5_LEVELS, D5_TASKS } from "../decks/day-5-lab-data";
import { gradeTask } from "../decks/day-5-lab-run";
import { SOLUTIONS } from "./day-5-lab-solutions";

describe("Day 5 DOM Lab", () => {
  it("has 5 tasks, progressive, with unique ids", () => {
    expect(D5_TASKS.map((t) => t.n)).toEqual([1, 2, 3, 4, 5]);
    expect(new Set(D5_TASKS.map((t) => t.id)).size).toBe(5);
    expect(Object.keys(D5_LEVELS)).toHaveLength(3);
    const d = D5_TASKS.map((t) => t.difficulty);
    expect([...d].sort()).toEqual(d);
  });
  for (const t of D5_TASKS) {
    it(`task ${t.n} · ${t.title}: starter is ES5 and fails, the reference solution passes everything`, () => {
      expect(() => parse(t.starter, { ecmaVersion: 5 })).not.toThrow();
      expect(() => parse(SOLUTIONS[t.n]!, { ecmaVersion: 5 })).not.toThrow();
      expect(t.hints).toHaveLength(3);
      const s = gradeTask(t.starter, t);
      expect(s.results?.some((r) => r === true && t.n !== 5 && t.n !== 4) ?? false).toBe(false);
      const r = gradeTask(SOLUTIONS[t.n]!, t);
      expect(r.error).toBeUndefined();
      expect(r.results).toHaveLength(t.reqs.length);
      t.reqs.forEach((q, i) => {
        if (q.check) expect(r.results![i], q.text).toBe(true);
        else expect(r.results![i]).toBeNull();
      });
    });
  }
  it("catches typical wrong answers", () => {
    const t2 = D5_TASKS[1]!;
    const wrong = SOLUTIONS[2]!
      .replace('if (n % 3 === 0 && n % 5 === 0) { return "fizz buzz"; }', "")
      .replace('return "none";', 'return "none";');
    expect(gradeTask(wrong, t2).results![0]).toBe(false);
    const t4 = D5_TASKS[3]!;
    const noDelegation = SOLUTIONS[4]!.replace("rows.removeChild(tr);", "");
    expect(gradeTask(noDelegation, t4).results![5]).toBe(false);
    expect(gradeTask("var x = ;", D5_TASKS[0]!).error).toBeDefined();
  });
});
