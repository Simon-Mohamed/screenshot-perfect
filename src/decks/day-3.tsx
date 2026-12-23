import type { Deck, SlideDefinition } from "../presentation/types";
import { baseDay3 } from "./day-3-base";
import { enhanced } from "./day-3-enhanced";
import { labSlides } from "./day-3-lab";
import { oopSlides } from "./day-3-oop";

/**
 * Day 3 deck. Slide IDs belong to content and are all kept. Interactive slides replace the static
 * ones of the same ID; slides without an override keep their original version (day-3-base).
 *
 * The DOM section (day-3-part-7 … day-3-solution-6) is NOT part of the Day 3 flow any more. It is
 * kept intact in `day3DomSlides`. Day 5 teaches the same material (src/decks/day-5-slides-a.tsx) with
 * its own IDs, reusing the same labs and demo data.
 *
 * Order: Objects … Date, OOP (the final section), then the practice slides, recap and closing.
 */
const overrides = new Map<string, SlideDefinition>(enhanced.map((s) => [s.id, s]));
const isDom = (id: string) =>
  id === "day-3-part-7" ||
  id.startsWith("day-3-dom-") ||
  [
    "day-3-predict-firstchild",
    "day-3-first-last",
    "day-3-challenge-6",
    "day-3-solution-6",
  ].includes(id);

const used = new Set<string>();
const slides: SlideDefinition[] = [];
export const day3DomSlides: SlideDefinition[] = [];

for (const s of baseDay3.slides) {
  if (isDom(s.id)) {
    const o = overrides.get(s.id);
    day3DomSlides.push(o ?? s);
    if (o) used.add(s.id);
    continue;
  }
  if (s.id === "day-3-recap") {
    slides.push(...oopSlides);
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
  // The Practice Lab sits after the recap; the closing slide stays last.
  if (s.id === "day-3-recap") slides.push(...labSlides);
}
for (const id of overrides.keys()) {
  if (!used.has(id)) throw new Error(`Day 3 override "${id}" matches no slide`);
}

export const day3Deck: Deck = { day: 3, title: baseDay3.title, slides };
