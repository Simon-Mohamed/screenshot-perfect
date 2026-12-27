import { createFileRoute } from '@tanstack/react-router';
import { day8Deck } from '../decks/day-8';
import { Presentation } from '../presentation/Presentation';
import { deckHead, validateDeckSearch } from '../presentation/types';
export const Route = createFileRoute('/day-8')({
  validateSearch: validateDeckSearch,
  head: () => deckHead(8),
  component: DayPresentation,
});
function DayPresentation() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  return <Presentation key="day-8" deck={day8Deck} search={search} onSlideChange={slide => {
    void navigate({ to: '.', search: previous => ({ ...previous, slide }), replace: true });
  }} />;
}
