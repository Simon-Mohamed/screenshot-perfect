import { CoverSlide, AwaitingMaterialsSlide, ClosingSlide } from '../presentation/FoundationSlides';
import type { Deck } from '../presentation/types';
// IDs belong to content, not position: keep them stable when reordering.
// Add this day's instructor-supplied materials only in this module.
export const day1Deck: Deck = {
  day: 1, title: 'JavaScript · Day 1',
  slides: [
    { id: 'day-1-welcome', title: 'JavaScript · Day 1', component: CoverSlide },
    { id: 'day-1-preparation', title: 'Course preparation', component: AwaitingMaterialsSlide },
    { id: 'day-1-closing', title: 'See you in the classroom', component: ClosingSlide },
  ],
};
