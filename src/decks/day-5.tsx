import type { Deck } from "../presentation/types";
import { slidesA } from "./day-5-slides-a";
import { slidesB } from "./day-5-slides-b";
import { slidesC } from "./day-5-slides-c";

/**
 * Day 5: the DOM (starting with the selection and tree-walking material recovered from Day 3, kept
 * there unchanged in `day3DomSlides`), then events, propagation, style, and the BOM.
 * IDs belong to content, not position: keep them stable when reordering.
 */
export const day5Deck: Deck = {
  day: 5,
  title: "JavaScript · Day 5",
  slides: [...slidesA, ...slidesB, ...slidesC],
};
