import { createFileRoute } from '@tanstack/react-router';
import { day4Deck } from '../decks/day-4';
import { Presentation } from '../presentation/Presentation';
import { deckHead, validateDeckSearch } from '../presentation/types';
export const Route = createFileRoute('/day-5')({
  validateSearch: validateDeckSearch,
  head: () => deckHead(5),
  component: DayPresentation,
});
function DayPresentation() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  return <Presentation key="day-4-engine" deck={day4Deck} search={search} onSlideChange={slide => {
    void navigate({ to: '.', search: previous => ({ ...previous, slide }), replace: true });
  }} />;
}