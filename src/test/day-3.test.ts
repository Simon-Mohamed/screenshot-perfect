import { describe, expect, it } from "vitest";
import { day3Deck } from "../decks/day-3";
import { DEMOS, FREEZE_ROWS, ROUND_ROWS } from "../decks/day-3-data";

/** Browser-console style formatting for logged values. */
function show(v: unknown, top = true): string {
  if (typeof v === "string") return top ? v : `'${v}'`;
  if (Array.isArray(v)) return `[${v.map((x) => show(x, false)).join(", ")}]`;
  if (v !== null && typeof v === "object") {
    const name = (v as object).constructor?.name;
    const body = `{${Object.entries(v)
      .map(([k, x]) => `${k}: ${show(x, false)}`)
      .join(", ")}}`;
    return name && name !== "Object" ? `${name} ${body}` : body;
  }
  return String(v);
}

interface Runnable {
  code: string;
  html?: string;
}

function run({ code, html }: Runnable): { out: string[]; error?: string } {
  const out: string[] = [];
  const console = { log: (...a: unknown[]) => out.push(a.map((x) => show(x)).join(" ")) };
  const before = new Set(Object.getOwnPropertyNames(globalThis));
  document.body.innerHTML = html ?? "";
  try {
    new Function("console", "document", code)(console, document);
    return { out };
  } catch (e) {
    const err = e as Error;
    return { out, error: `${err.name}: ${err.message}` };
  } finally {
    // Sloppy-mode `this.x = ...` in a plain call leaks globals: remove them.
    for (const k of Object.getOwnPropertyNames(globalThis))
      if (!before.has(k)) delete (globalThis as never)[k];
  }
}

describe("Day 3 content", () => {
  it("has unique day-3 slide ids, opening with the cover and ending with the closing slide", () => {
    const ids = day3Deck.slides.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) expect(id.startsWith("day-3-")).toBe(true);
    expect(ids[0]).toBe("day-3-welcome");
    expect(ids.at(-1)).toBe("day-3-closing");
    for (let part = 1; part <= 6; part++) expect(ids).toContain(`day-3-part-${part}`);
    expect(ids).toContain("day-3-oop-part");
    expect(ids.some((id) => id.startsWith("day-3-dom-"))).toBe(false);
  });

  it.each(Object.entries(DEMOS))("demo prints exactly what the slide shows: %s", (_id, demo) => {
    const { out, error } = run(demo);
    if ("random" in demo && demo.random) {
      expect(error).toBeUndefined();
      for (let i = 0; i < 200; i++) expect(demo.random).toContain(run(demo).out[0]);
      return;
    }
    if ("throws" in demo && demo.throws) {
      expect(error, "this demo is expected to throw").toBeDefined();
      out.push(error as string);
    } else {
      expect(error).toBeUndefined();
    }
    expect(out).toEqual(demo.out);
  });

  it.each(ROUND_ROWS.map((r) => [r.expr, r] as const))("rounding row is correct: %s", (_e, row) => {
    const value = new Function(`return (${row.expr});`)() as unknown;
    expect(String(value)).toBe(row.result);
    expect(typeof value).toBe(row.type);
  });

  it.each(FREEZE_ROWS.map((r) => [r.mode, r] as const))(
    "permission table is correct: %s",
    (_m, row) => {
      const make = () => {
        const o: Record<string, unknown> = { a: 1, b: 2 };
        if (row.mode === "Object.seal") Object.seal(o);
        if (row.mode === "Object.freeze") Object.freeze(o);
        return o;
      };
      const o1 = make();
      Reflect.set(o1, "c", 3);
      expect("c" in o1).toBe(row.add);
      const o2 = make();
      Reflect.set(o2, "a", 99);
      expect(o2["a"] === 99).toBe(row.edit);
      const o3 = make();
      Reflect.deleteProperty(o3, "b");
      expect(!("b" in o3)).toBe(row.remove);
    },
  );

  it("random formulas stay in range", () => {
    for (let i = 0; i < 5000; i++) {
      const roll = Math.floor(Math.random() * 6) + 1;
      expect(roll).toBeGreaterThanOrEqual(1);
      expect(roll).toBeLessThanOrEqual(6);
      const n = Math.trunc(Math.random() * 10);
      expect(n).toBeGreaterThanOrEqual(0);
      expect(n).toBeLessThanOrEqual(9);
    }
  });
});
