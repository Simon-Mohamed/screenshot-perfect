import { CoverSlide, AwaitingMaterialsSlide, ClosingSlide } from '../presentation/FoundationSlides';
import type { Deck } from '../presentation/types';
// IDs belong to content, not position: keep them stable when reordering.
// Add this day's instructor-supplied materials only in this module.
export const day5Deck: Deck = {
  day: 5, title: 'JavaScript · Day 5',
  slides: [
    { id: 'day-5-welcome', title: 'JavaScript · Day 5', component: CoverSlide },
    { id: 'day-5-preparation', title: 'Course preparation', component: AwaitingMaterialsSlide },
    { id: 'day-5-closing', title: 'See you in the classroom', component: ClosingSlide },
  ],
};
