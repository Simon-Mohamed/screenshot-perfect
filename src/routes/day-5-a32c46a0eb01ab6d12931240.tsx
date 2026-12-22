import { createFileRoute } from '@tanstack/react-router';
import { day5Deck } from '../decks/day-5';
import { Presentation } from '../presentation/Presentation';
import { deckHead, validateDeckSearch } from '../presentation/types';
export const Route = createFileRoute('/day-5-a32c46a0eb01ab6d12931240')({
  validateSearch: validateDeckSearch,
  head: () => deckHead(5),
  component: DayPresentation,
});
function DayPresentation() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  return <Presentation key="day-5" deck={day5Deck} search={search} onSlideChange={slide => {
    void navigate({ to: '.', search: previous => ({ ...previous, slide }), replace: true });
  }} />;
}
