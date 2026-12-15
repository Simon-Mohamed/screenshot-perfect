import { CoverSlide, AwaitingMaterialsSlide, ClosingSlide } from '../presentation/FoundationSlides';
import type { Deck } from '../presentation/types';
// IDs belong to content, not position: keep them stable when reordering.
// Add this day's instructor-supplied materials only in this module.
export const day4Deck: Deck = {
  day: 4, title: 'JavaScript · Day 4',
  slides: [
    { id: 'day-4-welcome', title: 'JavaScript · Day 4', component: CoverSlide },
    { id: 'day-4-preparation', title: 'Course preparation', component: AwaitingMaterialsSlide },
    { id: 'day-4-closing', title: 'See you in the classroom', component: ClosingSlide },
  ],
};
