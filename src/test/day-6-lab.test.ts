// @vitest-environment jsdom
import { parse } from "acorn";
import { describe, expect, it } from "vitest";
import { D6_LEVELS, D6_TASKS } from "../decks/day-6-lab-data";
import { gradeTask } from "../decks/day-6-lab-run";
import { SOLUTIONS } from "./day-6-lab-solutions";

describe("Day 6 Practice Lab", () => {
  it("has 6 progressive tasks with unique ids", () => {
    expect(D6_TASKS.map((t) => t.n)).toEqual([1, 2, 3, 4, 5, 6]);
    expect(new Set(D6_TASKS.map((t) => t.id)).size).toBe(6);
    expect(Object.keys(D6_LEVELS)).toHaveLength(3);
    const d = D6_TASKS.map((t) => t.difficulty);
    expect([...d].sort()).toEqual(d);
  });
  for (const t of D6_TASKS) {
    it(`task ${t.n} · ${t.title}: starter is ES5 and fails, the reference solution passes everything`, () => {
      expect(() => parse(t.starter, { ecmaVersion: 5 })).not.toThrow();
      expect(() => parse(SOLUTIONS[t.n]!, { ecmaVersion: 5 })).not.toThrow();
      expect(t.hints).toHaveLength(3);
      const s = gradeTask(t.starter, t);
      expect(s.results?.some((r) => r === false) ?? true).toBe(true);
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
    const t4 = D6_TASKS[3]!;
    const noStatus = SOLUTIONS[4]!.replace("xhr.status === 200", "true");
    expect(gradeTask(noStatus, t4).results![2]).toBe(false);
    const t5 = D6_TASKS[4]!;
    const noCatch = SOLUTIONS[5]!.replace("catch (err)", "catch (err) { throw err; } catch (e2)");
    expect(() => parse(noCatch, { ecmaVersion: 5 })).toThrow();
    const noTry = `var xhr = new XMLHttpRequest(); xhr.open("GET", "https://jsonplaceholder.typicode.com/page");
xhr.onload = function () { JSON.parse(xhr.response); }; xhr.send();`;
    expect(gradeTask(noTry, t5).results![1]).toBe(false);
    const t6 = D6_TASKS[5]!;
    const noErr = SOLUTIONS[6]!.replace(/xhr\.onerror = [^\n]+\n/, "");
    expect(gradeTask(noErr, t6).results![3]).toBe(false);
    const t2 = D6_TASKS[1]!;
    const session = SOLUTIONS[2]!.replace('; expires=" + d.toUTCString()', '"');
    expect(gradeTask(session, t2).results![1]).toBe(false);
    expect(gradeTask("var x = ;", D6_TASKS[0]!).error).toBeDefined();
  });
});
