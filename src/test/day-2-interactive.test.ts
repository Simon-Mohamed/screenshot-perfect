import { describe, expect, it } from "vitest";
import { day2Deck } from "../decks/day-2";
import { DEMOS } from "../decks/day-2-data";
import { QUIZ2 } from "../decks/day-2-part-3";
import { runCode } from "../decks/day-2-run";

const run = (code: string) => runCode(code);

describe("Day 2 interactive slides", () => {
  it("keeps the playground and quiz right before the recap", () => {
    const ids = day2Deck.slides.map((s) => s.id);
    const i = ids.indexOf("day-2-recap");
    expect(ids.slice(i - 2, i)).toEqual(["day-2-playground", "day-2-quiz"]);
  });

  it.each(QUIZ2.map((q) => [q.code, q] as const))("quiz answer is real: %s", (_c, q) => {
    expect(q.options).toContain(q.correct);
    expect(run(q.code).out).toEqual([q.correct]);
  });

  it("challenge solutions pass the lab tests", () => {
    const d = DEMOS["solution-discount"].code.split("\n\n")[0] as string;
    expect(run(`${d}\nconsole.log(applyDiscount(100, 20));`).out).toEqual(["80"]);
    expect(run(`${d}\nconsole.log(applyDiscount(50));`).out).toEqual(["50"]);
    const n = DEMOS["solution-name"].code.split("\n\n")[0] as string;
    expect(run(`${n}\nconsole.log(formatName("   sARA  "));`).out).toEqual(["Sara"]);
    expect(
      run(
        "console.log([45, 80, 62, 95, 30].filter(function (s) { return s >= 50; }).map(function (s) { return s + 5; }));",
      ).out,
    ).toEqual(["[85, 67, 100]"]);
  });

  it("states facts used in slide prose correctly", () => {
    expect(run('console.log(greet("a"));\nvar greet = function (n) { return n; };').error).toMatch(
      /TypeError/,
    );
    expect(run('console.log(greet("a"));\nfunction greet(n) { return n; }').out).toEqual(["a"]);
    expect(
      run("function f(a, b) { return arguments.length; }\nconsole.log(f(1, 2, 3, 4));").out,
    ).toEqual(["4"]);
    expect(run("function f(x) { return x || 10; }\nconsole.log(f(0));").out).toEqual(["10"]);
    expect(run("function f(x = 10) { return x; }\nconsole.log(f(0), f(undefined));").out).toEqual([
      "0 10",
    ]);
    expect(run('var w = "cat"; w[0] = "b"; console.log(w);').out).toEqual(["cat"]);
    expect(run('console.log("abc".charAt(9) === "", "abc"[9], "abc".at(-1));').out).toEqual([
      "true undefined c",
    ]);
    expect(run('console.log("JavaScript".slice(2, -1), "abc".substring(2, 0));').out).toEqual([
      "vaScrip ab",
    ]);
    expect(
      run('console.log("a-b-a".replace("a", "x"), "a-b-a".replaceAll("a", "x"));').out,
    ).toEqual(["x-b-a x-b-x"]);
    expect(run("console.log([10, 9, 1, 100].sort());").out).toEqual(["[1, 10, 100, 9]"]);
    expect(run("var a = [1]; var b = [...a]; b.push(2); console.log(a);").out).toEqual(["[1]"]);
    expect(run("console.log(String(null)); console.log(null.toString());").error).toMatch(
      /TypeError/,
    );
  });
});

describe("Day 2 predict slides", () => {
  it.each([
    ["predict-return", "undefined"],
    ["predict-string", "cairo"],
    ["predict-reference", "['a', 'b', 'c']"],
  ] as const)("%s really prints %s", (id, answer) => {
    expect(run(DEMOS[id].code).out.join(" ")).toBe(answer);
  });
});

import {
  callbackScenario,
  cutScenario,
  endsScenario,
  mapScenario,
  referenceScenario,
  reassignScenario,
  valueScenario,
} from "../decks/day-2-walk";

describe("Day 2 animated walkthroughs", () => {
  const all = [
    ["value", valueScenario()],
    ["reference", referenceScenario()],
    ["reassign", reassignScenario()],
    ["callback", callbackScenario()],
    ...(["push", "pop", "shift", "unshift"] as const).map((m) => [m, endsScenario(m)] as const),
    ...(["slice", "splice"] as const).map((m) => [m, cutScenario(m)] as const),
    ...(["map", "filter"] as const).map((m) => [m, mapScenario(m)] as const),
  ] as const;

  it.each(all)("%s: displayed output equals the real program output", (_n, s) => {
    expect(run(s.code).error).toBeUndefined();
    expect(s.out).toEqual(run(s.code).out);
  });

  it.each(all)("%s: highlighted lines exist in the code", (_n, s) => {
    const lines = s.code.split("\n").length;
    for (const f of s.frames) expect(f.line >= 1 && f.line <= lines).toBe(true);
  });
});

import { PART1_TOPICS } from "../decks/day-2";

describe("Day 2 Part 1 topic order", () => {
  it("lists the function topics in the agreed order, each group contiguous", () => {
    expect(PART1_TOPICS.map((t) => t.topic)).toEqual([
      "Function declaration",
      "Parameters",
      "Default values",
      "Return",
      "Function expression",
      "Anonymous function",
      "Callback function",
      "Returning a function",
      "Higher-order function",
      "IIFE",
      "Passing values: by value and by reference",
    ]);
    const ids = day2Deck.slides.map((s) => s.id);
    let at = ids.indexOf("day-2-why-functions");
    for (const t of PART1_TOPICS) {
      expect(ids.slice(at, at + t.ids.length)).toEqual(t.ids.map((i) => `day-2-${i}`));
      at += t.ids.length;
    }
    expect(ids[at]).toBe("day-2-part-2");
  });

  it("keeps all remaining 73 slides with unique ids", () => {
    const ids = day2Deck.slides.map((s) => s.id);
    expect(ids.length).toBe(73);
    expect(new Set(ids).size).toBe(73);
  });
});
