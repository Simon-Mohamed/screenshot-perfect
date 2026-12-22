import { describe, expect, it } from "vitest";
import * as acorn from "acorn";
import { day3Deck, day3DomSlides } from "../decks/day-3";
import {
  FULL_CODE,
  FULL_WORLD,
  POLY_BASE,
  SIMPLE_WORLD,
  WORLD_CODE,
  assignTrace,
  blueprintTrace,
  ctorInheritTrace,
  ctorMethodsTrace,
  ctorRestoreTrace,
  fullTrace,
  polyWorld,
  protoInheritTrace,
  protoIntroTrace,
  shadowTrace,
  twoThingsTrace,
} from "../decks/day-3-oop-traces";
import { LOOK_FULL, LOOK_SIMPLE, PREDICT_OOP, bankBalance, lookupFrames } from "../decks/day-3-oop";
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

describe("Day 3 OOP section", () => {
  const ids = day3Deck.slides.map((s) => s.id);
  it("is the last section: opener after Date, before practice/recap, DOM excluded", () => {
    expect(ids.indexOf("day-3-oop-part")).toBeGreaterThan(ids.indexOf("day-3-solution-5"));
    expect(ids.indexOf("day-3-oop-part")).toBeLessThan(ids.indexOf("day-3-recap"));
    expect(ids.some((i) => i.includes("-dom-"))).toBe(false);
    expect(day3DomSlides.length).toBeGreaterThan(10);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("follows the required teaching order", () => {
    const order = [
      "oop-intro",
      "oop-prototype-intro",
      "oop-own-vs-proto",
      "oop-lookup",
      "oop-shadow",
      "oop-two-things",
      "oop-ctor-inherit",
      "oop-proto-inherit",
      "oop-bad-assign",
      "oop-ctor-restore",
      "oop-full",
      "oop-override",
      "oop-encapsulation",
      "oop-abstraction",
    ].map((i) => ids.indexOf(`day-3-${i}`));
    expect(order.every((i) => i > 0)).toBe(true);
    expect([...order].sort((a, b) => a - b)).toEqual(order);
  });

  const traces = {
    blueprint: blueprintTrace(),
    ctorMethods: ctorMethodsTrace(),
    protoIntro: protoIntroTrace(),
    twoThings: twoThingsTrace(),
    shadow: shadowTrace(),
    call: ctorInheritTrace("call"),
    forgot: ctorInheritTrace("forgot"),
    protoInherit: protoInheritTrace(),
    create: assignTrace("create"),
    same: assignTrace("same"),
    restored: ctorRestoreTrace("restored"),
    missing: ctorRestoreTrace("missing"),
    full: fullTrace(),
  };

  it.each(Object.entries(traces))("%s is valid ES5 and its frames match the code", (_n, t) => {
    expect(() => acorn.parse(t.code, { ecmaVersion: 5 })).not.toThrow();
    expect(t.frames.every(Boolean)).toBe(true);
    expect(t.frames.every((f) => f.line >= 1 && f.line <= t.code.split("\n").length)).toBe(true);
  });

  it("real results of the key comparisons", () => {
    expect(traces.ctorMethods.out).toEqual(["false"]);
    expect(traces.protoIntro.out).toEqual(["true"]);
    expect(traces.shadow.out).toEqual(["Ahmed", "Unknown"]);
    expect(traces.call.out).toEqual(["Ahmed 3"]);
    expect(traces.forgot.out).toEqual(["undefined 3"]);
    expect(traces.create.out).toEqual(["undefined"]);
    expect(traces.same.out).toEqual(["function"]);
    expect(traces.restored.out).toEqual(["true", "false"]);
    expect(traces.missing.out).toEqual(["false", "true"]);
    expect(traces.protoInherit.out).toEqual(["true"]);
  });

  it("lookup animations follow the real chain and find the real owner", () => {
    const r = lookupFrames(FULL_WORLD, LOOK_FULL[1] as (typeof LOOK_FULL)[number]);
    expect(r.frames).toHaveLength(2); // student1, then Student.prototype
    expect(r.out).toEqual(["Ahmed studies"]);
    expect(
      lookupFrames(FULL_WORLD, LOOK_FULL[2] as (typeof LOOK_FULL)[number]).frames,
    ).toHaveLength(3);
    const miss = lookupFrames(SIMPLE_WORLD, LOOK_SIMPLE[4] as (typeof LOOK_SIMPLE)[number]);
    expect(miss.frames).toHaveLength(4); // through null
    expect(miss.out).toEqual(["undefined"]);
    for (const o of LOOK_SIMPLE) expect(() => lookupFrames(SIMPLE_WORLD, o)).not.toThrow();
    for (const o of LOOK_FULL) expect(() => lookupFrames(FULL_WORLD, o)).not.toThrow();
  });

  it("polymorphism: closest wins, parent returns when the override is deleted", () => {
    expect(run3(`${POLY_BASE}\nstudent1.introduce();`).out).toEqual(["Ahmed, grade 3"]);
    expect(run3(`${POLY_BASE}\nperson1.introduce();`).out).toEqual(["Hi, I'm Sara"]);
    expect(polyWorld("student", true).code).toContain("delete Student.prototype.introduce");
  });

  it("OOP predict slides offer the real output", () => {
    for (const p of Object.values(PREDICT_OOP)) {
      expect(p.options).toContain(run3(p.code).out.join(" "));
      expect(() => acorn.parse(p.code, { ecmaVersion: 5 })).not.toThrow();
    }
  });

  it("every code block shown in the OOP section is ES5", () => {
    for (const c of [FULL_CODE, POLY_BASE, WORLD_CODE])
      expect(() => acorn.parse(c, { ecmaVersion: 5 })).not.toThrow();
    for (const q of QUIZ3) expect(() => acorn.parse(q.code, { ecmaVersion: 5 })).not.toThrow();
  });

  it("encapsulation: methods guard the balance but direct writes still work (public)", () => {
    expect(bankBalance(["acct.deposit(200);"])).toBe(1200);
    expect(bankBalance(["acct.deposit(-50);"])).toBe(1000);
    expect(bankBalance(["acct.withdraw(5000);"])).toBe(1000);
    expect(bankBalance(["acct.balance = 999999;"])).toBe(999999);
  });

  it("closure version hides the balance", () => {
    expect(
      run3(
        "function A(b) { this.get = function () { return b; }; }\nvar a = new A(5);\nconsole.log(a.b, a.get());",
      ).out,
    ).toEqual(["undefined 5"]);
  });
});
