import { createFileRoute } from '@tanstack/react-router';
import { day5Deck } from '../decks/day-5';
import { Presentation } from '../presentation/Presentation';
import { deckHead, validateDeckSearch } from '../presentation/types';
export const Route = createFileRoute('/day-4-1f3fc5db7eb81d0f4edfbace')({
  validateSearch: validateDeckSearch,
  head: () => deckHead(4),
  component: DayPresentation,
});
function DayPresentation() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  return <Presentation key="day-5-dom" deck={day5Deck} search={search} onSlideChange={slide => {
    void navigate({ to: '.', search: previous => ({ ...previous, slide }), replace: true });
  }} />;
}
