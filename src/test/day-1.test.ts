import { describe, expect, it } from "vitest";
import { day1Deck, DAY1_ORDER } from "../decks/day-1";
import { CHECKED_EXPRS } from "../decks/day-1-data";
import { DEMOS, SNIPPETS, type Demo } from "../decks/day-1-demos";
import { runProgram } from "../decks/day-1-engine";
import { QUIZ_ITEMS } from "../decks/day-1-part-c";

// The 53 IDs of the first version of the deck. They must keep working for links and refreshes.
const ORIGINAL_IDS = [
  "welcome",
  "agenda",
  "part-1",
  "html-css-js",
  "definition",
  "history",
  "uses",
  "part-2",
  "including",
  "external",
  "engines",
  "part-3",
  "variables",
  "declare-assign",
  "naming-rules",
  "naming-conventions",
  "var-reassign",
  "var-redeclare",
  "part-4",
  "datatype-map",
  "primitives",
  "number-string",
  "boolean-undefined-null",
  "part-5",
  "operator-types",
  "plus-rules",
  "minus-rules",
  "part-6",
  "coercion",
  "left-to-right",
  "coercion-ledger",
  "minus-traces",
  "power-comma",
  "conversion",
  "falsy",
  "part-7",
  "assignment",
  "increment",
  "comparison",
  "equality",
  "logical",
  "default-value",
  "part-8",
  "if-else",
  "switch",
  "ternary",
  "for",
  "while",
  "part-9",
  "user-methods",
  "confirm-writeln",
  "recap",
  "closing",
].map((s) => `day-1-${s}`);

describe("Day 1 content", () => {
  it("has unique, stable, day-prefixed slide ids", () => {
    const ids = day1Deck.slides.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) expect(id.startsWith("day-1-")).toBe(true);
    expect(ids).toEqual([...DAY1_ORDER]);
  });

  it("opens with the welcome slide and ends with the closing slide", () => {
    expect(day1Deck.slides[0]?.id).toBe("day-1-welcome");
    expect(day1Deck.slides.at(-1)?.id).toBe("day-1-closing");
  });

  it("keeps every original slide id and covers all nine parts", () => {
    const ids = day1Deck.slides.map((s) => s.id);
    for (const id of ORIGINAL_IDS) expect(ids).toContain(id);
    for (let part = 1; part <= 9; part++) expect(ids).toContain(`day-1-part-${part}`);
  });

  it.each(CHECKED_EXPRS.map((r) => [r.expr, r] as const))(
    "displayed result is correct: %s",
    (_e, row) => {
      const value = new Function(`return (${row.expr});`)() as unknown;
      expect(String(value)).toBe(row.result);
      expect(typeof value).toBe(row.type);
    },
  );
});

describe("Day 1 programs print what the slides claim", () => {
  it.each(Object.entries(DEMOS) as [string, Demo][])("demo %s", (_k, d) => {
    const r = runProgram(d.code, {
      ...(d.prompts ? { prompts: d.prompts } : {}),
      ...(d.confirms ? { confirms: d.confirms } : {}),
    });
    expect(r.error).toBeUndefined();
    expect(r.out).toEqual(d.out);
  });

  it.each(Object.entries(SNIPPETS))("snippet %s", (_k, s) => {
    expect(runProgram(s.code).out).toEqual(s.out);
  });

  it("kiosk charges 50 EGP for a 25 year old who confirms", () => {
    const d = DEMOS.miniApp;
    const r = runProgram(d.code, { prompts: ["25"], confirms: [true] });
    expect(r.page).toEqual(["Paid 50 EGP"]);
  });

  it.each(QUIZ_ITEMS.map((q) => [q.code, q] as const))("quiz answer is real: %s", (_c, q) => {
    expect(q.options).toContain(q.correct);
    expect(runProgram(q.code).out).toEqual([q.correct]);
  });
});
