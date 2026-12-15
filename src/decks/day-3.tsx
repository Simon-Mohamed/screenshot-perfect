import { CoverSlide, AwaitingMaterialsSlide, ClosingSlide } from '../presentation/FoundationSlides';
import type { Deck } from '../presentation/types';
// IDs belong to content, not position: keep them stable when reordering.
// Add this day's instructor-supplied materials only in this module.
export const day3Deck: Deck = {
  day: 3, title: 'JavaScript · Day 3',
  slides: [
    { id: 'day-3-welcome', title: 'JavaScript · Day 3', component: CoverSlide },
    { id: 'day-3-preparation', title: 'Course preparation', component: AwaitingMaterialsSlide },
    { id: 'day-3-closing', title: 'See you in the classroom', component: ClosingSlide },
  ],
};
