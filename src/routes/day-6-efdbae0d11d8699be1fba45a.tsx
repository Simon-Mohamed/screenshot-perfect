import { createFileRoute, redirect } from '@tanstack/react-router';
import { validateDeckSearch } from '../presentation/types';
export const Route = createFileRoute('/day-6-efdbae0d11d8699be1fba45a')({
  validateSearch: validateDeckSearch,
  beforeLoad: ({ search }) => {
    throw redirect({ to: '/day-6', search, replace: true, statusCode: 301 });
  },
});
