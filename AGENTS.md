<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Presentation architecture
- Keep each daily deck in `src/decks/day-N.tsx` and import only that deck from its matching explicit route; student navigation must never cross deck boundaries.
- `src/presentation/Presentation.tsx` owns shared controls, keyboard/swipe, fullscreen, overview and print; new day content must not duplicate the engine.
- Register slides with stable content IDs, not positional IDs; validated `?slide=<id>` is the source of navigation state and uses replacement history to preserve refresh without history spam.
- All slide contexts use `ScaledSlide` and `SlideLayout` at 1920×1080; edit the shared `--slide-*` typography and semantic palette in `src/styles.css` to restyle consistently.
- New lesson components wrap `SlideLayout`; use semantic projected typography and shared code/column/panel primitives, not normal application text sizes.
- `?print=true` renders only the current day's deck and waits for fonts/images before invoking browser print; do not add an all-days export or student course dashboard.
- Build lesson slides with the shared kit: `src/presentation/lesson-kit.tsx` (Lesson, PartOpener, Code, Ledger, Trace, Rules, Chips, Note, Added) plus `lesson-helpers.tsx` (`slide()`, `highlight()`). Its styles are the namespaced `.ls-*` block in `src/styles.css`; extend it additively and never restyle it in a way that changes completed days. Day 1 (`src/decks/day-1.tsx`) is the reference for layout variety.
- Teaching approach: the instructor's material defines a day's topics, objectives, sequence and terminology; demo and code files are references, not a slide-by-slide script. Slides may use fresh examples, analogies and interactive widgets, but must not drop essential concepts or add unrelated advanced topics. Fresh material no longer needs `<Added>`; use it only for notes clearly outside the lecture scope.
- Every output a slide shows must be real: compute it by running the code (see `src/decks/day-1-engine.ts` and `LiveCode`/`TraceView` in `day-1-labs.tsx`/`day-1-ui.tsx`) or verify it in a test (`src/test/day-1.test.ts`, `day-1-data.ts`); never type results by hand.
- Code is shown without font ligatures (`>=`, `==`, `===` must look exactly as typed); that rule is the last block of `src/styles.css`, so keep new `font:` shorthands above it.
- Day 2 added `Callout` (predict / mistake / tip / challenge / check), `Cells` (index boxes) and the `Ledger wide` option to the lesson kit, and a stricter test pattern: every code panel comes from a `DEMOS` entry (`src/decks/day-2-data.ts`) that `src/test/day-2.test.ts` executes with a captured console and compares to the displayed output (demos that must throw set `throws: true`). Teaching aids are never lecture content; keep them in callouts.
- Day 3 ends with the OOP section (`src/decks/day-3-oop*.tsx`, `day-3-proto.tsx`): prototype diagrams are drawn from live objects by really running ES5 code (`trace`, `runEnv`), and tests parse every shown block with `acorn` at `ecmaVersion: 5`. The DOM section is no longer part of Day 3 but is kept intact in `day3DomSlides` (exported from `src/decks/day-3.tsx`); Day 5 reuses its labs and `DEMOS` and re-registers the slides under `day-5-dom-*` IDs.
- Day 5 (DOM + BOM) is `src/decks/day-5.tsx` = `day-5-slides-a/b/c.tsx`. Every code panel is a `DEMOS5` entry (`day-5-data.ts`) that `src/test/day-5.test.ts` runs for real (`day-5-run.ts`: a DOM page with scripted user actions, a virtual clock for timers, a fresh frame for globals) and compares with the printed output. `LivePage` mounts a real page in the slide and runs the editable code on it; `DomWalk`, `InsertLab`, `PropLab` and the BOM simulations (`day-5-bom*.tsx`, pure models in `day-5-bom-logic.ts`) compute their frames from real DOM calls.
- Day 5 also has paired HTML | JavaScript demos (`day-5-pair.tsx`, `day-5-pair-run.ts`: `trackRun` records what each selector matched) and a DOM Practice Lab after the recap (`day-5-lab*.ts(x)`, 5 tasks graded by running the student's ES5 on a fresh page and clicking it; reference solutions in `src/test/day-5-lab-solutions.ts`).
- Day 6 (Ajax, cookies, errors) is `src/decks/day-6.tsx` = `day-6-slides-a/b/c.tsx`. Every code panel is a `DEMOS6` entry (`day-6-data.ts`) really run by `run6`: `day-6-net.ts` gives code a faithful `XMLHttpRequest` that talks to a practice server (mimics jsonplaceholder, works offline) on a virtual clock, plus a `CookieJar` behind `document.cookie`. Labs (`AjaxLab`, `CookieLab`, `TraceWalk`, `XhrWalk`) live in `day-6-ui.tsx`; browser-only runs use `useAfterMount`. `src/test/day-6.test.ts` checks outputs, predict answers and the quiz. Day 5's only change for it: `ensureInnerText` is exported.
- Day 3 ends with the Practice Lab (`day-3-lab.tsx`, `-data.ts`, `-run.ts`, `.css`), inserted after `day-3-recap` and before `day-3-closing`: 10 ES5 tasks in 3 levels. Each requirement is an ES5 `check` expression run in the same program as the student code (`runEdited`). Reference solutions live only in `src/test/day-3-lab-solutions.ts` (never bundled) and `src/test/day-3-lab.test.ts` runs them, plus wrong answers, through the checks.
- Day 4 (engine pipeline, execution contexts, runtime, scope, hoisting, closures) is visual-first. Internal IDs stay `day-4-*` (`day: 4`) but the deck shows **Day 5** via `displayDay: 5`; no agenda slide. Files: `day-4.tsx`, `day-4-data.ts`, `day-4-diagram.tsx/.css` (node/edge kit), `day-4-flow.tsx`, `day-4-scope.tsx`, `day-4-viz.tsx` (call-stack Machine), `day-4.css`. `src/test/day-4.test.ts` runs every sample in a Node `vm` context and checks output, frame lines, creation-phase bindings via `acorn`, the AST, scope probes and quiz answers.

- Course order: Day 4 = DOM & BOM, Day 5 = JavaScript Engine. Deck identities are historical and intentionally crossed: `day-5.tsx` (`day: 5`, `displayDay: 4`, IDs `day-5-*`) is DOM & BOM; `day-4.tsx` (`day: 4`, `displayDay: 5`, IDs `day-4-*`) is the Engine. Routes follow the DISPLAYED day: `/day-4` opens DOM & BOM (`day5Deck`); `/day-5` opens the Engine (`day4Deck`). Old unique links redirect: `/day-4-1f3fc5db7eb81d0f4edfbace` and `/day-5-a32c46a0eb01ab6d12931240` (the former DOM link) both 301 to `/day-4`; Day 3 uses `/day-3` (old unique URL redirects). Day 6 retains a unique random suffix with no predictable alias, since the instructor shares that day individually. These links deter guessing, not authorization.
- Days 7-9 (ECMAScript 6, three consecutive days): `src/decks/day-{7,8,9}.tsx`, clean routes `/day-7`, `/day-8`, `/day-9` (`src/routes/day-N.tsx`; `routeTree.gen.ts` is regenerated by the tooling), `DayNumber` covers 1-9, slide IDs start `day-N-`. An empty deck renders a blank page (`Presentation` returns null), so do not share a day's link before it has slides; when a deck gets its first slide, add it to the `decks` array in `src/test/presentation.test.ts`. **Day 7 is built** (71 slides: var/let/const, spread, rest, destructuring, template literals, arrow functions, `??`, `?.`, Array API). Its samples live in `day-7-codes.ts`; the outputs shown are generated from really running them (`GEN7=1 bunx vitest run src/test/day-7.test.ts` rewrites `day-7-out.ts`, normal test runs verify it). Viz components: `day-7-viz.tsx` + `day-7.css`. **Day 8 is built** (57 slides: Set, Map, modern object syntax, Object.keys/values/entries/fromEntries/assign, for...of/for...in, the event loop, promises/fetch, async/await); samples in `day-8-codes.ts`, outputs regenerated with `GEN8=1 bunx vitest run src/test/day-8.test.ts` (fetch is a canned reply, time is virtual, so the harness in `src/test/day-7-run.ts` is async). Sample ids must be unique across Day 7 and 8 (they share `codeOf`; a test checks it). `fmt.ts` formats values like the browser console. **Day 9 is built** (43 slides: Symbol, iterators, generators, ES6 classes, modules); samples in `day-9-codes.ts` (`CODES9`, plus `MODS` multi-file module samples run with real Node ESM by `src/test/day-9-run.ts`), outputs regenerated with `GEN9=1 bunx vitest run src/test/day-9.test.ts`. Sample ids must be unique across Days 7-9. Viz: `day-9-viz.tsx`.
