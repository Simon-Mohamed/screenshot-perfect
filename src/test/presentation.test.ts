import { describe, expect, it } from 'vitest';
import { nextIndex, slideIndex, validateDeckSearch } from '../presentation/types';
import { day1Deck } from '../decks/day-1';
import { day2Deck } from '../decks/day-2';
import { day3Deck } from '../decks/day-3';
import { day4Deck } from '../decks/day-4';
import { day5Deck } from '../decks/day-5';
import { day6Deck } from '../decks/day-6';
import { day7Deck } from '../decks/day-7';
import { day8Deck } from '../decks/day-8';
import { day9Deck } from '../decks/day-9';
const decks = [day1Deck, day2Deck, day3Deck, day4Deck, day5Deck, day6Deck, day7Deck, day8Deck, day9Deck];
describe('Independent daily decks', () => {
  for (const deck of decks) {
    it(`Day ${deck.day} starts at its own first slide and clamps navigation`, () => {
      expect(slideIndex(deck.slides)).toBe(0);
      expect(nextIndex(0, deck.slides.length, 'previous')).toBe(0);
      expect(nextIndex(deck.slides.length - 1, deck.slides.length, 'next')).toBe(deck.slides.length - 1);
      expect(nextIndex(1, deck.slides.length, 'first')).toBe(0);
      expect(nextIndex(0, deck.slides.length, 'last')).toBe(deck.slides.length - 1);
      expect(nextIndex(0, deck.slides.length, 'next')).toBe(1);
      expect(nextIndex(1, deck.slides.length, 'previous')).toBe(0);
    });
    it(`Day ${deck.day} resolves stable IDs after reordering and ignores other-day IDs`, () => {
      const last = deck.slides.at(-1)!;
      const reordered = [last, ...deck.slides.slice(0, -1)];
      expect(slideIndex(reordered, last.id)).toBe(0);
      const otherDay = decks.find(d => d.day !== deck.day)!;
      expect(slideIndex(deck.slides, otherDay.slides.at(-1)!.id)).toBe(0);
      expect(deck.slides.every(s => s.id.startsWith(`day-${deck.day}-`))).toBe(true);
    });
  }
  it('Changing another day’s slide count does not change Day 1 bounds', () => {
    const extended = [...day2Deck.slides, { ...day2Deck.slides[0]!, id: 'day-2-extra' }];
    expect(nextIndex(0, day1Deck.slides.length, 'last')).toBe(day1Deck.slides.length - 1);
    expect(nextIndex(0, extended.length, 'last')).toBe(day2Deck.slides.length);
  });
  it('Accepts independent print mode and rejects malformed slide coordinates', () => {
    expect(validateDeckSearch({ print: true, slide: 'day-1-welcome' })).toEqual({ print: true, slide: 'day-1-welcome' });
    expect(validateDeckSearch({ print: '', slide: 4 })).toEqual({ print: true });
    expect(validateDeckSearch({ print: 'false' })).toEqual({});
  });
});

describe('course sequence', () => {
  it('shows DOM & BOM as Day 4 and the JavaScript Engine as Day 5', () => {
    expect(day5Deck.displayDay).toBe(4);
    expect(day5Deck.slides[0]?.id).toBe('day-5-welcome');
    expect(day4Deck.displayDay).toBe(5);
    expect(day4Deck.slides[0]?.id).toBe('day-4-welcome');
  });
});

describe('ES6 days (Day 7-9) foundation', () => {
  it('are independent decks that accept only their own slide IDs and add no shared bounds', () => {
    for (const [deck, day] of [[day7Deck, 7], [day8Deck, 8], [day9Deck, 9]] as const) {
      expect(deck.day).toBe(day);
      expect(deck.displayDay).toBeUndefined();
      expect(deck.slides.every(s => s.id.startsWith(`day-${day}-`))).toBe(true);
    }
    expect(decks.every(d => d.slides.length > 0)).toBe(true);
  });
});
