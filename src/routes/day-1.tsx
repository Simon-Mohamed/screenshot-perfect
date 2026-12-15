import { createFileRoute } from '@tanstack/react-router';
import { day1Deck } from '../decks/day-1';
import { Presentation } from '../presentation/Presentation';
import { deckHead, validateDeckSearch } from '../presentation/types';
export const Route = createFileRoute('/day-1')({
  validateSearch: validateDeckSearch,
  head: () => deckHead(1),
  component: DayPresentation,
});
function DayPresentation() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  return <Presentation key="day-1" deck={day1Deck} search={search} onSlideChange={slide => {
    void navigate({ to: '.', search: previous => ({ ...previous, slide }), replace: true });
  }} />;
}
