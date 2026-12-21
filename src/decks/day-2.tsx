import type { Deck, SlideDefinition } from "../presentation/types";
import { baseDay2 } from "./day-2-base";
import { part1Slides } from "./day-2-part-1";
import { part2Slides } from "./day-2-part-2";
import { part3Slides } from "./day-2-part-3";
import { part4Slides } from "./day-2-part-4";

/**
 * Day 2 deck. Slide IDs belong to content and are all kept. Interactive lesson slides replace the
 * static ones of the same ID; slides without an override keep their original version (day-2-base).
 * New slides (playground, quiz) sit just before the recap.
 */
const overrides = new Map<string, SlideDefinition>(
  [...part1Slides, ...part2Slides, ...part3Slides, ...part4Slides].map((s) => [s.id, s]),
);
const used = new Set<string>();

const slides: SlideDefinition[] = [];
for (const s of baseDay2.slides) {
  if (s.id === "day-2-recap") {
    for (const id of ["day-2-playground", "day-2-quiz"]) {
      const n = overrides.get(id);
      if (n) (slides.push(n), used.add(id));
    }
  }
  const o = overrides.get(s.id);
  slides.push(o ?? s);
  if (o) used.add(s.id);
}
for (const id of overrides.keys()) {
  if (!used.has(id)) throw new Error(`Day 2 override "${id}" matches no slide`);
}

/**
 * Part 01 teaching order. Each topic is a group that keeps its explanations, demos, activities and
 * questions together; only the order of the groups is defined here (slides keep their content and IDs).
 */
export const PART1_TOPICS: readonly { topic: string; ids: readonly string[] }[] = [
  { topic: "Function declaration", ids: ["why-functions", "kinds", "declaration"] },
  {
    topic: "Parameters",
    ids: ["parameters", "missing-args", "arguments-object"],
  },
  {
    topic: "Default values",
    ids: ["defaults-manual", "defaults-es6", "defaults-zero", "challenge-1", "solution-1"],
  },
  { topic: "Return", ids: ["return", "return-stops", "predict-return", "predict-return-answer"] },
  { topic: "Function expression", ids: ["expression"] },
  { topic: "Anonymous function", ids: ["anonymous", "arrow-forms"] },
  { topic: "Callback function", ids: ["callback"] },
  { topic: "Returning a function", ids: ["returns-function", "extra-call"] },
  { topic: "Higher-order function", ids: ["higher-order"] },
  { topic: "IIFE", ids: ["iife", "iife-args", "iife-return"] },
  {
    topic: "Passing values: by value and by reference",
    ids: ["pass-value", "pass-reference", "pass-reassign"],
  },
];

const part1Ids = PART1_TOPICS.flatMap((t) => t.ids.map((id) => `day-2-${id}`));
const first = slides.findIndex((s) => s.id === "day-2-why-functions");
const last = slides.findIndex((s) => s.id === "day-2-solution-1");
const block = slides.slice(first, last + 1);
if (block.length !== part1Ids.length || block.some((s) => !part1Ids.includes(s.id))) {
  throw new Error(
    `Day 2 Part 1 order must list exactly the slides of Part 1 (${block.length}/${part1Ids.length}): missing ${part1Ids.filter((i) => !block.some((s) => s.id === i))} extra ${block.filter((s) => !part1Ids.includes(s.id)).map((s) => s.id)}`,
  );
}
const byId = new Map(block.map((s) => [s.id, s]));
slides.splice(first, block.length, ...part1Ids.map((id) => byId.get(id) as SlideDefinition));

export const day2Deck: Deck = { day: 2, title: baseDay2.title, slides };
