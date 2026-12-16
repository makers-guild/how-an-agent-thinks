# Implementation plan (plan mode, step 3)

**Status: awaiting approval. No code has been written.**

The work is split into two parallel tracks of roughly equal size so Alex and Matt can build at the same time:

- **Track A, Story, panels and content (Alex):** `SPEC-A-story-and-panels.md`
- **Track B, Engine, shell and delivery (Matt):** `SPEC-B-engine-and-shell.md`

They meet only at the contracts in `docs/CONTRACTS.md`. Each track can be developed and tested alone: Track A against a playground page and a fixture, Track B against the fixture and stub panels.

## How the split balances

| Track A (Alex) | Size | Track B (Matt) | Size |
|---|---|---|---|
| Trace data: 19 steps, 2 branches, comparison | L | Scaffold, lint, tests, CI, GitHub Pages deploy | M |
| Trace data tests and `computeContext()` | S | Playback reducer, branches, `resolveView()`, tests | L |
| Workspace panel: reasoning, tool call, terminal, editor, diff | L | Controls: step, play/pause, speed, scrubber | M |
| Conversation panel | S | Keyboard shortcuts, live region, focus handling | M |
| Context meter with true scale, mix bar, breakdown, note | M | Loop diagram with stage highlighting and motion | M |
| `<Term>` hover/tap definitions and glossary data | M | "What if?" toggles, branch banner, lesson card, exit | M |
| Chatbot vs agent section | M | Layout, responsive stacking, theming, light/dark, reduced motion | M |
| Five things, glossary, try it yourself sections | S | Lighthouse 95+, phone checks, cross-browser pass | M |
| README, GIF, "How this was built" | S | | |

Rough effort is even: Track A is heavier on writing and rendering, Track B on state, interaction and accessibility plumbing.

## Phases

Each phase ends with: `npm run build` and `npm test` pass, then stop and summarise what changed (per the kick-off rules).

### Phase 0: Contracts and scaffold (both, about half a day together)

1. Answer `docs/QUESTIONS.md`, approve `docs/TRACE-DRAFT.md`.
2. **[B]** Scaffold Vite + React + TypeScript, Vitest, ESLint, Prettier, folder layout from CONTRACTS.md §1, empty `tokens.css` with frozen names.
3. **[A]** Commit `src/trace/types.ts` and `src/dev/fixture.ts` (3 steps, one branch of 2 steps) that type-checks.
4. **[B]** Commit `src/engine/types.ts`.
5. Both review and merge. Log React choice and any Q answers in DECISIONS.md. **Contracts are frozen from here.**

### Phase 1: Build in parallel (independent)

| Track A | Track B |
|---|---|
| A1. `computeContext()` + tests against fixture | B1. Playback reducer + `resolveView()` + tests, incl. branch enter/exit |
| A2. Workspace panel, all 7 block kinds, playground page | B2. App shell layout with stub panels, responsive stacking |
| A3. Conversation panel and Context meter | B3. Controls bar, keyboard, live region |
| A4. Full `trace.ts` from the approved draft + data tests | B4. Loop diagram and What-if UI, using the fixture |
| | B5. GitHub Actions: build, test, deploy to Pages |

### Phase 2: Integrate (both, short)

1. **[B]** Swap stub panels for Track A's real ones in `App.tsx`; switch from fixture to `trace.ts`.
2. Both walk through the full story on desktop and phone and log issues against the owning track.
3. Check the acceptance criteria that span both halves: loop diagram matches stage, meter grows and adds up, branches keep your place.

### Phase 3: Finish in parallel

| Track A | Track B |
|---|---|
| A5. `<Term>` component and glossary terms in all text | B6. Motion polish, reduced motion, light/dark |
| A6. Chatbot vs agent section | B7. Accessibility and Lighthouse pass (95+), phone portrait |
| A7. Five things, glossary, try it yourself | B8. Timed run: a first-time visitor finishes in under 3 minutes |
| A8. README, GIF, "How this was built with Claude Code" | B9. Final deploy and live link |

### Phase 4: Review

Each person plays with the other's half and moves the ticket to Review on the project board, per Makers Guild ways of working.

## Working together

- One repo, `main` protected. Branches are `a/<topic>` and `b/<topic>`. Small PRs; the other person reviews anything that touches a contract.
- No remote is configured yet. Create one under the `makers-guild` org when ready, then add the Pages workflow (B5).
- Each person runs their own Claude Code session with their own spec file as the source of truth, plus `SPEC.md` and `docs/CONTRACTS.md` for context.

## Risks

- **Contract drift.** Mitigated by freezing in Phase 0 and the review rule.
- **Trace content changing UI needs** (e.g. a new block kind). Add it as a contract change, not a workaround.
- **Accuracy.** Any change to the story is checked against the "don't make the agent seem magical" rule. Q1 is the first example.
