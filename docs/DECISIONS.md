# Decisions log

Append only. Prefix with [A] (Alex), [B] (Matt) or [both]. Proposed entries become agreed when the team signs off in Phase 0.

## 2026-12-16 · Planning

- **[both] Split into two parallel specs.** Requested by Alex so Alex and Matt can build at the same time. Track A (Alex): story, panels and content. Track B (Matt): engine, shell and delivery. They meet only at `docs/CONTRACTS.md`, which is frozen after Phase 0. *Agreed by Alex's request; ownership can be swapped.*
- **[both] Bug wording reversed from SPEC.md (proposed, see QUESTIONS Q1).** A percentage discount and percentage tax commute, so "discount before tax instead of after" would not be a real bug. The trace uses a discount taken off after VAT, calculated on the pre-VAT price, which gives £110 instead of £108.
- **[both] Agent's first fix breaks the 0% case (proposed).** It turns the spec's "0% discount edge case" into a realistic slip (dropping VAT on the 0% shortcut) that the tests catch, and the final fix is simpler code.
- **[both] Project instructions are shown as loaded automatically at session start (proposed).** That is how Claude Code treats CLAUDE.md, so step 2 is not shown as a tool call.
- **[both] Context meter at true scale plus a "what's in it" mix bar (proposed, Q2).** Avoids a misleading fake window.
- **[both] React + TypeScript (proposed, Q3).** Typed component props give the two tracks a clean seam.
- **[both] Branches are side trips that return to their anchor (proposed, Q4).**

## 2026-12-17 · Project skeleton (B1, set up by Alex's Claude session because Matt was away)

- **[B] Scaffold from the current official `create-vite` react-ts template:** Vite 8, React 19, TypeScript 7 (strict). Matt to review and own from here.
- **[B] oxlint instead of ESLint.** SPEC-B said ESLint, but the current Vite template ships oxlint, and typescript-eslint doesn't yet cover TypeScript 7. Matt can switch back if he prefers.
- **[B] Vitest with jsdom and Testing Library**, one smoke test. `base` is set to `/how-an-agent-thinks/` for GitHub Pages.
- **[B] `tokens.css` contains every frozen variable name from CONTRACTS.md §7** with placeholder light and dark values. `src/engine/types.ts` and the Pages workflow are not written yet; they are still Matt's.

## 2026-12-19 · Track A

- **[A] Workspace syntax colouring is a ~60-line local tokenizer** (`src/panels/workspace/tokenize.ts`) instead of a library. It only has to colour short, known TS, JSON and Markdown snippets, works offline and adds nothing to the bundle.
- **[A] The panel playground is its own dev page, `playground.html`**, rather than a `?playground` route in `App.tsx`. That means Track A doesn't need to touch Matt's `App.tsx`, and Vite leaves it out of the production build automatically. Matt can drop the `?playground` route from CONTRACTS.md §8 or keep it pointing here.
- **[A] Panels are built around `StepWorkspace({ step })`** until `src/engine/types.ts` exists; `WorkspacePanel({ view })` will be a one-line wrapper (`view.current`).
- **[A] `{term:id|shown text}` marker form added** alongside `{term:id}` (CONTRACTS.md §6), so a term can be shown as "tools" or "agent's" while linking to one glossary entry. Purely additive; `{term:id}` still works.
- **[A] `<Term>` uses the tooltip pattern**: a button with `aria-describedby` pointing to the definition. It opens on hover, focus or tap, closes on blur, mouse-leave or Escape, and is drawn in a portal so scrolling panels never clip it. Its Escape handler stops propagation so it won't also exit a What-if branch.

## 2026-12-19 · Phase 0 (Track B)

- **[B] Reviewed and accepted the B1 scaffold as is**, including oxlint in place of ESLint. `npm ci`, build, test, lint and format check all pass. Fonts are system stacks, so there are no runtime network requests.
- **[B] `src/engine/types.ts` written to CONTRACTS.md §3**, with one change in form: `resolveView` is exported as a type (`ResolveView`) rather than `export declare function`. A declared function has no implementation, so importing it would give `undefined` at runtime. The real function lives in `src/engine/playback.ts` with the same signature.
- **[B] Open contract question for Alex:** CONTRACTS.md §1 says `playback.ts` exports `resolveSequence()`, but §3 names the function `resolveView()`. Track B follows §3. Suggest fixing §1 to match.
- **[both] Contracts signed off; §1 corrected.** Alex confirmed `resolveView()` is right and changed nothing else. CONTRACTS.md §1 now says `resolveView()`, to match §3. Alex is already building against the contracts, so they are frozen from here.
