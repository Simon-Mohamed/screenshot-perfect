import { describe, expect, it } from "vitest";
import { day2Deck } from "../decks/day-2";
import { DEMOS, SLICE_ROWS, STRING_CONTEXT, SUBSTR_ROWS } from "../decks/day-2-data";

/** Browser-console style formatting for logged values. */
function show(v: unknown, top = true): string {
  if (typeof v === "string") return top ? v : `'${v}'`;
  if (Array.isArray(v)) return `[${v.map((x) => show(x, false)).join(", ")}]`;
  return String(v);
}

function run(code: string, prelude = ""): { out: string[]; error?: string } {
  const out: string[] = [];
  const console = { log: (...a: unknown[]) => out.push(a.map((x) => show(x)).join(" ")) };
  try {
    new Function("console", `${prelude}\n${code}`)(console);
  } catch (e) {
    const err = e as Error;
    return { out, error: `${err.name}: ${err.message}` };
  }
  return { out };
}

// Some demos call functions that a previous demo defines.
const LEVEL1 = DEMOS["returns-function"].code.replace(/\nlevel1\(\)\(\)\(\);$/, "");

const RUNTASK = DEMOS["higher-order"].code.split("\n\n")[0] as string;

describe("Day 2 content", () => {
  it("has unique day-2 slide ids, opening with the cover and ending with the closing slide", () => {
    const ids = day2Deck.slides.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) expect(id.startsWith("day-2-")).toBe(true);
    expect(ids[0]).toBe("day-2-welcome");
    expect(ids.at(-1)).toBe("day-2-closing");
    for (let part = 1; part <= 3; part++) expect(ids).toContain(`day-2-part-${part}`);
  });

  it.each(Object.entries(DEMOS))("demo prints exactly what the slide shows: %s", (id, demo) => {
    const prelude =
      id === "returns-function-steps" || id === "extra-call"
        ? LEVEL1
        : id === "callback-inline"
          ? RUNTASK
          : "";
    const { out, error } = run(demo.code, prelude);
    if ("throws" in demo && demo.throws) {
      expect(error, "this demo is expected to throw").toBeDefined();
      out.push(error as string);
    } else {
      expect(error).toBeUndefined();
    }
    expect(out).toEqual(demo.out);
  });

  it.each([...SLICE_ROWS, ...SUBSTR_ROWS].map((r) => [r.expr, r] as const))(
    "string ledger row is correct: %s",
    (_e, row) => {
      const value = new Function(`${STRING_CONTEXT} return (${row.expr});`)() as unknown;
      expect(String(value)).toBe(row.result);
      expect(typeof value).toBe(row.type);
    },
  );
});
