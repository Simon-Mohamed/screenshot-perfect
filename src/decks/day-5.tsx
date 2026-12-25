import type { Deck } from "../presentation/types";
import { slidesA } from "./day-5-slides-a";
import { slidesB } from "./day-5-slides-b";
import { slidesC } from "./day-5-slides-c";
import { domLabSlides } from "./day-5-lab";

/**
 * Day 5: the DOM (starting with the selection and tree-walking material recovered from Day 3, kept
 * there unchanged in `day3DomSlides`), then events, propagation, style, and the BOM.
 * IDs belong to content, not position: keep them stable when reordering.
 */
export const day5Deck: Deck = {
  day: 5,
  displayDay: 4,
  title: "JavaScript · Day 4",
  slides: (() => {
    const all = [...slidesA, ...slidesB, ...slidesC];
    // the DOM Practice Lab sits after the recap and before the closing slide
    const end = all.findIndex((s) => s.id === "day-5-closing");
    return end < 0
      ? [...all, ...domLabSlides]
      : [...all.slice(0, end), ...domLabSlides, ...all.slice(end)];
  })(),
};
