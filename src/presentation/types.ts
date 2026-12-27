import type { ComponentType } from 'react';
export type DayNumber = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;
export interface SlideProps { day: DayNumber; number: number; total: number }
export interface SlideDefinition { id: string; title: string; component: ComponentType<SlideProps> }
/** `displayDay` only changes the day number people read; `day` stays the identity (IDs, routes). */
export interface Deck { day: DayNumber; displayDay?: DayNumber; title: string; slides: readonly SlideDefinition[] }
export interface DeckSearch { slide?: string; print?: boolean }
export function validateDeckSearch(raw: Record<string, unknown>): DeckSearch {
  return { ...(typeof raw['slide'] === 'string' ? { slide: raw['slide'] } : {}), ...(raw['print'] === true || raw['print'] === 'true' || raw['print'] === '' ? { print: true } : {}) };
}
export function slideIndex(slides: readonly SlideDefinition[], id?: string): number {
  const index = slides.findIndex(s => s.id === id);
  return Math.max(0, index);
}
export function nextIndex(index: number, total: number, action: 'next' | 'previous' | 'first' | 'last'): number {
  if (action === 'first') return 0;
  if (action === 'last') return Math.max(0, total - 1);
  return Math.max(0, Math.min(total - 1, index + (action === 'next' ? 1 : -1)));
}
export function deckHead(day: DayNumber) {
  const title = `Day ${day} — ITI JavaScript Course`;
  const description = `Independent Day ${day} presentation for the ITI JavaScript training course.`;
  return { meta: [{ title }, { name: 'description', content: description }, { property: 'og:title', content: title }, { property: 'og:description', content: description }, { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary_large_image' }] };
}
