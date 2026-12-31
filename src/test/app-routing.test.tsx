import { QueryClient } from "@tanstack/react-query";
import { createRouter, rootRouteId } from "@tanstack/react-router";
import { describe, expect, it } from "vitest";

import { routeTree } from "@/routeTree.gen";

// Match routes without running loaders or rendering: loaders may need a server or
// network the test run lacks, and jsdom never loads the stylesheets React waits on.
describe("App routing", () => {
  it("matches a page for / instead of falling back to not found", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });

    const matches = router.matchRoutes("/");

    expect(matches.at(-1)?.routeId).not.toBe(rootRouteId);
  });
});

// Days 3–6 use their requested simple URLs; replaced links keep redirecting.
describe("Individually shared daily links", () => {
  it("Day 3 matches /day-3 and retains its old link for redirection", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });
    expect(router.matchRoutes("/day-3-5b7415898c8181e43052db2b").at(-1)?.routeId).toBe("/day-3-5b7415898c8181e43052db2b");
    expect(router.matchRoutes("/day-3").at(-1)?.routeId).toBe("/day-3");
    expect(router.matchRoutes("/day-3-5b7415898c8181e43052db2x").at(-1)?.routeId).toBe(rootRouteId);
  });
  it("Day 4 matches /day-4 and retains its old link for redirection", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });
    expect(router.matchRoutes("/day-4-1f3fc5db7eb81d0f4edfbace").at(-1)?.routeId).toBe("/day-4-1f3fc5db7eb81d0f4edfbace");
    expect(router.matchRoutes("/day-4").at(-1)?.routeId).toBe("/day-4");
    expect(router.matchRoutes("/day-4-1f3fc5db7eb81d0f4edfbacx").at(-1)?.routeId).toBe(rootRouteId);
  });
  it("Day 5 matches /day-5 and retains its old link for redirection", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });
    expect(router.matchRoutes("/day-5-a32c46a0eb01ab6d12931240").at(-1)?.routeId).toBe("/day-5-a32c46a0eb01ab6d12931240");
    expect(router.matchRoutes("/day-5").at(-1)?.routeId).toBe("/day-5");
    expect(router.matchRoutes("/day-5-a32c46a0eb01ab6d1293124x").at(-1)?.routeId).toBe(rootRouteId);
  });
  it("Day 6 matches /day-6 and retains its former unique link for redirection", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });
    expect(router.matchRoutes("/day-6-efdbae0d11d8699be1fba45a").at(-1)?.routeId).toBe("/day-6-efdbae0d11d8699be1fba45a");
    expect(router.matchRoutes("/day-6").at(-1)?.routeId).toBe("/day-6");
    expect(router.matchRoutes("/day-6-efdbae0d11d8699be1fba45x").at(-1)?.routeId).toBe(rootRouteId);
  });
  for (const day of [1, 2]) {
    it(`Day ${day} keeps its original link`, () => {
      const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });
      expect(router.matchRoutes(`/day-${day}`).at(-1)?.routeId).toBe(`/day-${day}`);
    });
  }
});

describe("ES6 days", () => {
  for (const day of [7, 8, 9]) {
    it(`Day ${day} matches /day-${day} only`, () => {
      const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });
      expect(router.matchRoutes(`/day-${day}`).at(-1)?.routeId).toBe(`/day-${day}`);
      expect(router.matchRoutes(`/day-${day}x`).at(-1)?.routeId).toBe(rootRouteId);
    });
  }
});
