import { CoverSlide, AwaitingMaterialsSlide, ClosingSlide } from '../presentation/FoundationSlides';
import type { Deck } from '../presentation/types';
// IDs belong to content, not position: keep them stable when reordering.
// Add this day's instructor-supplied materials only in this module.
export const day2Deck: Deck = {
  day: 2, title: 'JavaScript · Day 2',
  slides: [
    { id: 'day-2-welcome', title: 'JavaScript · Day 2', component: CoverSlide },
    { id: 'day-2-preparation', title: 'Course preparation', component: AwaitingMaterialsSlide },
    { id: 'day-2-closing', title: 'See you in the classroom', component: ClosingSlide },
  ],
};
