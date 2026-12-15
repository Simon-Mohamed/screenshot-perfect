import { createFileRoute, redirect } from "@tanstack/react-router";

// The home route ships no og:image, so serve-time hosting can inject the
// project's social preview (explicit og:image or latest screenshot).
export const Route = createFileRoute("/")({
  beforeLoad: () => { throw redirect({ to: '/day-1' }); },
  head: () => ({ meta: [{ title: 'ITI JavaScript Course' }, { name: 'description', content: 'Instructor-led JavaScript presentations for ITI.' }, { property: 'og:title', content: 'ITI JavaScript Course' }, { property: 'og:description', content: 'Independent daily classroom presentations.' }, { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary_large_image' }] }),
});
