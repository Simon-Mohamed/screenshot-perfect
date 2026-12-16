import { describe, expect, it } from "vitest";
import { day1Deck } from "../decks/day-1";
import { ALL_CHECKED } from "../decks/day-1-data";

describe("Day 1 content", () => {
  it("has unique, stable, day-prefixed slide ids", () => {
    const ids = day1Deck.slides.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) expect(id.startsWith("day-1-")).toBe(true);
  });

  it("opens with the welcome slide and ends with the closing slide", () => {
    expect(day1Deck.slides[0]?.id).toBe("day-1-welcome");
    expect(day1Deck.slides.at(-1)?.id).toBe("day-1-closing");
  });

  it("covers every agenda part from the lecture", () => {
    const ids = day1Deck.slides.map((s) => s.id);
    for (let part = 1; part <= 9; part++) expect(ids).toContain(`day-1-part-${part}`);
  });

  // Every output shown on a slide must equal what JavaScript really produces.
  it.each(ALL_CHECKED.map((r) => [r.expr, r] as const))(
    "displayed result is correct: %s",
    (_e, row) => {
      const value = new Function(`return (${row.expr});`)() as unknown;
      expect(String(value)).toBe(row.result);
      expect(typeof value).toBe(row.type);
    },
  );
});
