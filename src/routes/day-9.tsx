import { createFileRoute } from '@tanstack/react-router';
import { day9Deck } from '../decks/day-9';
import { Presentation } from '../presentation/Presentation';
import { deckHead, validateDeckSearch } from '../presentation/types';
export const Route = createFileRoute('/day-9')({
  validateSearch: validateDeckSearch,
  head: () => deckHead(9),
  component: DayPresentation,
});
function DayPresentation() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  return <Presentation key="day-9" deck={day9Deck} search={search} onSlideChange={slide => {
    void navigate({ to: '.', search: previous => ({ ...previous, slide }), replace: true });
  }} />;
}
