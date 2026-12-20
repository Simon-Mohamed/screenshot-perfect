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

export const day2Deck: Deck = { day: 2, title: baseDay2.title, slides };
