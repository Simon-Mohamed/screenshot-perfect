import { CoverSlide, AwaitingMaterialsSlide, ClosingSlide } from '../presentation/FoundationSlides';
import type { Deck } from '../presentation/types';
// IDs belong to content, not position: keep them stable when reordering.
// Add this day's instructor-supplied materials only in this module.
export const day6Deck: Deck = {
  day: 6, title: 'JavaScript · Day 6',
  slides: [
    { id: 'day-6-welcome', title: 'JavaScript · Day 6', component: CoverSlide },
    { id: 'day-6-preparation', title: 'Course preparation', component: AwaitingMaterialsSlide },
    { id: 'day-6-closing', title: 'See you in the classroom', component: ClosingSlide },
  ],
};
