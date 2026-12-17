import type { LedgerRow } from "../presentation/lesson-kit";

/**
 * Every expression below appears in the Day 1 lecture code (script.js). The `result` and `type`
 * shown on the slides are verified against real JavaScript evaluation in src/test/day-1.test.ts.
 */
export const COERCION_ROWS: readonly LedgerRow[] = [
  {
    expr: 'false + "5"',
    result: "false5",
    type: "string",
    note: "the string forces concatenation",
  },
  {
    expr: "undefined + 5",
    result: "NaN",
    type: "number",
    note: "undefined → NaN, then NaN + number → NaN",
  },
  { expr: "typeof NaN", result: "number", type: "string", note: "NaN is still of type number" },
  { expr: "NaN", result: "NaN", type: "number", note: "console.log(NaN)" },
  { expr: "null + 5", result: "5", type: "number", note: "Number(null) = 0, so 0 + 5" },
];

export const EQUALITY_ROWS: readonly LedgerRow[] = [
  { expr: '"5" == 5', result: "true", type: "boolean" },
  { expr: "true == 1", result: "true", type: "boolean" },
  { expr: '"5" === 5', result: "false", type: "boolean" },
  { expr: "true === 1", result: "false", type: "boolean" },
];

/** Other lecture expressions whose displayed outputs are verified. */
export const OTHER_CHECKED: readonly LedgerRow[] = [
  { expr: '3 + 5 + 2 + "9"', result: "109", type: "string" },
  { expr: '"9" + 3 + 5 + 2', result: "9352", type: "string" },
  { expr: '10 - "mona"', result: "NaN", type: "number" },
  { expr: 'NaN - "5"', result: "NaN", type: "number" },
  { expr: "3 ** 2", result: "9", type: "number" },
  { expr: "true < 3", result: "true", type: "boolean" },
  { expr: "5 && undefined && 2", result: "undefined", type: "undefined" },
  { expr: "0 || null || 2", result: "2", type: "number" },
  { expr: "Boolean(-1)", result: "true", type: "boolean" },
  { expr: 'Number("5.3t")', result: "NaN", type: "number" },
  { expr: "null + 5", result: "5", type: "number" },
];

export const ALL_CHECKED: readonly LedgerRow[] = [
  ...COERCION_ROWS,
  ...EQUALITY_ROWS,
  ...OTHER_CHECKED,
];
