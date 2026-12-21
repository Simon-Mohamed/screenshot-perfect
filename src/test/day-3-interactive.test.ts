import { describe, expect, it } from "vitest";
import { day3Deck } from "../decks/day-3";
import { DEMOS } from "../decks/day-3-data";
import { PREDICTS, QUIZ3, dateCode, randomInt, tryChange } from "../decks/day-3-enhanced";
import { run3 } from "../decks/day-3-run";
import {
  cabScenario,
  copyScenario,
  teamScenario,
  thisScenario,
  type CabMode,
  type CopyMode,
  type TeamMode,
  type ThisMode,
} from "../decks/day-3-walks";

describe("Day 3 interactive slides", () => {
  it("keeps the playground and quiz right before the recap", () => {
    const ids = day3Deck.slides.map((s) => s.id);
    const i = ids.indexOf("day-3-recap");
    expect(ids.slice(i - 2, i)).toEqual(["day-3-playground", "day-3-quiz"]);
  });

  it.each(QUIZ3.map((q) => [q.code, q] as const))("quiz answer is real: %s", (_c, q) => {
    expect(q.options).toContain(q.correct);
    expect(run3(q.code).out).toEqual([q.correct]);
  });

  it.each(Object.entries(PREDICTS))("predict slide %s offers the real output", (_k, p) => {
    const demo: { code: string; html?: string } = DEMOS[p.id];
    expect(p.options).toContain(run3(demo.code, demo.html).out.join(" "));
  });

  it.each(["alias", "spread", "clone"] as CopyMode[])("copy walk (%s) matches a real run", (m) => {
    const s = copyScenario(m);
    expect(run3(s.code).out).toEqual(s.out);
  });
  it.each(["shared", "cloned"] as TeamMode[])("team walk (%s) matches a real run", (m) => {
    const s = teamScenario(m);
    expect(run3(s.code).out).toEqual(s.out);
  });
  it.each(["dot", "detached", "bound"] as ThisMode[])("this walk (%s) matches a real run", (m) => {
    const s = thisScenario(m);
    expect(run3(s.code).out).toEqual(s.out);
  });
  it.each(["call", "apply", "bind"] as CabMode[])("call/apply/bind walk (%s) matches", (m) => {
    const s = cabScenario(m);
    expect(run3(s.code).out).toEqual(s.out);
  });

  it("freeze layers: what each lock really allows", () => {
    const stuck = (l: "open" | "seal" | "freeze" | "deep") =>
      ['user.name = "Z";', "user.age = 3;", "delete user.name;", 'user.prefs.theme = "d";'].map(
        (c) => tryChange(l, c).stuck,
      );
    expect(stuck("open")).toEqual([true, true, true, true]);
    expect(stuck("seal")).toEqual([true, false, false, true]);
    expect(stuck("freeze")).toEqual([false, false, false, true]);
    expect(stuck("deep")).toEqual([false, false, false, false]);
  });

  it("random formula stays in range and reaches both ends", () => {
    expect(randomInt(1, 6, () => 0)).toBe(1);
    expect(randomInt(1, 6, () => 0.999999)).toBe(6);
    expect(randomInt(5, 5)).toBe(5);
    for (let i = 0; i < 500; i++) {
      const v = randomInt(3, 9);
      expect(v >= 3 && v <= 9 && Number.isInteger(v)).toBe(true);
    }
  });

  it("setDate overflow examples run and roll over months and years", () => {
    const s = (m: number, d: number, y = 2027) => ({ id: "x", label: "", y, m, d }) as never;
    expect(run3(dateCode(s(0, 31), 30)).out).toEqual(["Tue Mar 02 2027"]);
    expect(run3(dateCode(s(11, 20), 20)).out).toEqual(["Sun Jan 09 2028"]);
    expect(run3(dateCode(s(1, 25, 2028), 5)).out).toEqual(["Wed Mar 01 2028"]);
  });

  it("states facts used in slide prose correctly", () => {
    expect(run3("var n = 0; function C(){ this.a = 1; } console.log(typeof C());").out).toEqual([
      "undefined",
    ]);
  });
});
