import { describe, expect, it } from "vitest";
import { examples } from "../decks/day-4";

describe("Day 4 walkthroughs", () => {
  for (const [name, { code, output, steps }] of Object.entries(examples)) {
    it(`${name}: real output and valid highlighted lines`, () => {
      const logs: string[] = [];
      try {
        new Function("console", code)({ log: (...a: unknown[]) => logs.push(a.map(String).join(" ")) });
      } catch (error) {
        logs.push((error as Error).name);
      }
      expect(logs).toEqual(output);
      for (const [line] of steps) expect(line).toBeLessThanOrEqual(code.split("\n").length);
    });
  }
});
