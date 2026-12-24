import { createFileRoute, redirect } from '@tanstack/react-router';
import { validateDeckSearch } from '../presentation/types';
export const Route = createFileRoute('/day-5-a32c46a0eb01ab6d12931240')({
  validateSearch: validateDeckSearch,
  beforeLoad: ({ search }) => {
    throw redirect({ to: '/day-5', search, replace: true, statusCode: 301 });
  },
});
