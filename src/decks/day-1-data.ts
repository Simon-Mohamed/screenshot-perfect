/** Static facts stated on Day 1 slides that are verified against real JavaScript in src/test/day-1.test.ts. */
export const CHECKED_EXPRS: readonly { expr: string; result: string; type: string }[] = [
  { expr: '"5" + 3', result: "53", type: "string" },
  { expr: '"5" - 3', result: "2", type: "number" },
  { expr: '1 + 2 + "3"', result: "33", type: "string" },
  { expr: "typeof NaN", result: "number", type: "string" },
  { expr: "typeof null", result: "object", type: "string" },
  { expr: "0 || 10", result: "10", type: "number" },
  { expr: '"10" < "9"', result: "true", type: "boolean" },
  { expr: '0 == ""', result: "true", type: "boolean" },
  { expr: "NaN === NaN", result: "false", type: "boolean" },
  { expr: "Number(null)", result: "0", type: "number" },
  { expr: 'Number("")', result: "0", type: "number" },
  { expr: "Number(undefined)", result: "NaN", type: "number" },
  { expr: '"mona" + " mohamed"', result: "mona mohamed", type: "string" },
];
