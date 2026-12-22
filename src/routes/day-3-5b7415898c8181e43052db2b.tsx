import { createFileRoute } from '@tanstack/react-router';
import { day3Deck } from '../decks/day-3';
import { Presentation } from '../presentation/Presentation';
import { deckHead, validateDeckSearch } from '../presentation/types';
export const Route = createFileRoute('/day-3-5b7415898c8181e43052db2b')({
  validateSearch: validateDeckSearch,
  head: () => deckHead(3),
  component: DayPresentation,
});
function DayPresentation() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  return <Presentation key="day-3" deck={day3Deck} search={search} onSlideChange={slide => {
    void navigate({ to: '.', search: previous => ({ ...previous, slide }), replace: true });
  }} />;
}
