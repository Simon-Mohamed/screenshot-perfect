import type { Deck, SlideDefinition } from "../presentation/types";
import { baseDay3 } from "./day-3-base";
import { enhanced } from "./day-3-enhanced";

/**
 * Day 3 deck. Slide IDs belong to content and are all kept. Interactive slides replace the static
 * ones of the same ID; slides without an override keep their original version (day-3-base), including
 * the existing labs. New slides (playground, quiz) sit just before the recap.
 */
const overrides = new Map<string, SlideDefinition>(enhanced.map((s) => [s.id, s]));
const used = new Set<string>();
const slides: SlideDefinition[] = [];
for (const s of baseDay3.slides) {
  if (s.id === "day-3-recap") {
    for (const id of ["day-3-playground", "day-3-quiz"]) {
      const n = overrides.get(id);
      if (n) {
        slides.push(n);
        used.add(id);
      }
    }
  }
  const o = overrides.get(s.id);
  slides.push(o ?? s);
  if (o) used.add(s.id);
}
for (const id of overrides.keys()) {
  if (!used.has(id)) throw new Error(`Day 3 override "${id}" matches no slide`);
}

export const day3Deck: Deck = { day: 3, title: baseDay3.title, slides };
