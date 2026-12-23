import { createFileRoute, redirect } from '@tanstack/react-router';
import { validateDeckSearch } from '../presentation/types';
export const Route = createFileRoute('/day-3-5b7415898c8181e43052db2b')({
  validateSearch: validateDeckSearch,
  beforeLoad: ({ search }) => {
    throw redirect({ to: '/day-3', search, replace: true, statusCode: 301 });
  },
});
