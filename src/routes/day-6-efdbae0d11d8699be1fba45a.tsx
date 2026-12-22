import { createFileRoute } from '@tanstack/react-router';
import { day6Deck } from '../decks/day-6';
import { Presentation } from '../presentation/Presentation';
import { deckHead, validateDeckSearch } from '../presentation/types';
export const Route = createFileRoute('/day-6-efdbae0d11d8699be1fba45a')({
  validateSearch: validateDeckSearch,
  head: () => deckHead(6),
  component: DayPresentation,
});
function DayPresentation() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  return <Presentation key="day-6" deck={day6Deck} search={search} onSlideChange={slide => {
    void navigate({ to: '.', search: previous => ({ ...previous, slide }), replace: true });
  }} />;
}
