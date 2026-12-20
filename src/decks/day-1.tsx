import type { Deck, SlideDefinition } from "../presentation/types";
import { frameSlides } from "./day-1-frame";
import { partASlides } from "./day-1-part-a";
import { partBSlides } from "./day-1-part-b";
import { partCSlides } from "./day-1-part-c";

/**
 * Day 1 deck. Slide IDs belong to content, never to position, and every ID from the first version
 * is kept so links and refreshes still work. The order below is the instructor's teaching sequence.
 * Slides are rebuilt as interactive teaching material (see AGENTS.md, "Teaching approach").
 */
export const DAY1_ORDER = [
  "day-1-welcome",
  "day-1-agenda",
  "day-1-part-1",
  "day-1-html-css-js",
  "day-1-definition",
  "day-1-history",
  "day-1-uses",
  "day-1-part-2",
  "day-1-including",
  "day-1-external",
  "day-1-engines",
  "day-1-part-3",
  "day-1-variables",
  "day-1-declare-assign",
  "day-1-naming-rules",
  "day-1-naming-conventions",
  "day-1-var-reassign",
  "day-1-var-redeclare",
  "day-1-part-4",
  "day-1-datatype-map",
  "day-1-primitives",
  "day-1-number-string",
  "day-1-boolean-undefined-null",
  "day-1-part-5",
  "day-1-operator-types",
  "day-1-plus-rules",
  "day-1-minus-rules",
  "day-1-part-6",
  "day-1-coercion",
  "day-1-left-to-right",
  "day-1-coercion-ledger",
  "day-1-minus-traces",
  "day-1-power-comma",
  "day-1-conversion",
  "day-1-falsy",
  "day-1-part-7",
  "day-1-assignment",
  "day-1-increment",
  "day-1-comparison",
  "day-1-equality",
  "day-1-logical",
  "day-1-default-value",
  "day-1-part-8",
  "day-1-if-else",
  "day-1-switch",
  "day-1-ternary",
  "day-1-for",
  "day-1-while",
  "day-1-part-9",
  "day-1-user-methods",
  "day-1-confirm-writeln",
  "day-1-playground",
  "day-1-quiz",
  "day-1-recap",
  "day-1-closing",
] as const;

const pool = new Map<string, SlideDefinition>();
for (const s of [...frameSlides, ...partASlides, ...partBSlides, ...partCSlides]) pool.set(s.id, s);

export const day1Deck: Deck = {
  day: 1,
  title: "JavaScript · Day 1",
  slides: DAY1_ORDER.map((id) => {
    const s = pool.get(id);
    if (!s) throw new Error(`Day 1 slide "${id}" is not defined`);
    return s;
  }),
};
