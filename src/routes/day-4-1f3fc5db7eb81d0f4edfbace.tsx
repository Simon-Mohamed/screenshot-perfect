import { createFileRoute, redirect } from '@tanstack/react-router';
import { validateDeckSearch } from '../presentation/types';
export const Route = createFileRoute('/day-4-1f3fc5db7eb81d0f4edfbace')({
  validateSearch: validateDeckSearch,
  beforeLoad: ({ search }) => {
    throw redirect({ to: '/day-4', search, replace: true, statusCode: 301 });
  },
});
