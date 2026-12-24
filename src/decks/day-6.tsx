import type { Deck } from "../presentation/types";
import { slidesA } from "./day-6-slides-a";
import { slidesB } from "./day-6-slides-b";
import { slidesC } from "./day-6-slides-c";

/**
 * Day 6: synchronous and asynchronous code, XML and JSON, client / server / API, Ajax with
 * XMLHttpRequest, cookies and error handling. Every demo really runs (day-6-net.ts: a practice server,
 * a cookie jar and a virtual clock). IDs belong to content, not position: keep them stable when reordering.
 */
export const day6Deck: Deck = {
  day: 6,
  title: "JavaScript · Day 6",
  slides: [...slidesA, ...slidesB, ...slidesC],
};
