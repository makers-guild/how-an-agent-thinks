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

## 2026-12-19 · Phase 1 (Track B)

Engine (B2):

- **[B] Play stops at two points:** the last main step and each branch's lesson card (the branch's last step). Play does not open the comparison by itself; only Next past the last step does.
- **[B] Play at the end of the story starts again from step 1.** Play on a lesson card returns to the anchor and carries on playing.
- **[B] Back (←) on a branch's first step leaves the branch at its anchor.** Next on the lesson card does the same ("finishing the lesson").
- **[B] Entering or exiting a branch pauses play.** Any step change restarts the 8 s / speed timer, so a manual step while playing gets a full interval.
- **[B] `resolveView` builds branch `history` from `returnTo`:** main steps before the anchor for `replacesFrom: "anchor"`, up to and including it for `"afterAnchor"`, then the branch steps so far.

Shell (B3 to B7):

- **[B] Stage colours reuse the story colours:** task = user, plan and adjust = reasoning, act = tool call, observe = tool result, done = agent. Used by the loop diagram and the scrubber ticks. No new tokens.
- **[B] Layout order:** loop diagram, What-if toggle / banner / lesson, panels, then the controls bar, which is sticky to the bottom of the viewport while the explainer is on screen (phones and desktop). Panels are three columns from 60rem, stacked below that. The shell gives each panel a visible heading (Conversation, Agent's workspace, Context window), so Alex's panels should not repeat them.
- **[B] At the comparison, `ChatbotVsAgent` replaces the three panels**; Previous goes back to the last step.
- **[B] Previous and Next use `aria-disabled` rather than `disabled`** at the ends, so keyboard focus is not lost.
- **[B] Speed is four toggle buttons (`aria-pressed`)**, not a select, per "real buttons or a native range input".
- **[B] Keyboard shortcuts** are ignored in form fields (including the scrubber, which has its own arrow keys) and with Ctrl/Alt/Cmd held. Space is left to buttons and links when they have focus. Shortcuts also skip events that are already `defaultPrevented`. Esc that closes a `<Term>` definition never reaches the shortcut listener, because `<Term>` stops it propagating (see Alex's entry).
- **[B] Live region:** silent on page load, then "Step N of M. <srSummary>". In a branch it says "What if N of M. …" to match the controls. At the comparison: "End of the story. Chatbot vs agent comparison."
- **[B] Focus:** entering a branch moves focus to the banner heading; leaving it moves focus back to the What-if button, but only if focus would otherwise be lost (the pressed button disappeared).
- **[B] Theme:** follows the system setting until the visitor presses the toggle, then remembers the choice in `localStorage`. A small inline script in `index.html` applies it before first paint to avoid a flash.
- **[B] `--color-system` (light) darkened from #64748b to #475569** to reach 4.5:1 on `--surface-code`. A test (`src/styles/tokens.test.ts`) now checks every colour token against every surface in both themes.
- **[B] `?playground` redirects to Alex's `playground.html`** in dev builds, so CONTRACTS.md §8 stays true without a contract change. Production builds drop it. `?step=<id>` only accepts main step ids; anything else opens step 1.
- **[B] Stub panels** live in `src/shell/StubPanels.tsx` with the contract's props, and are deleted in Phase 2.

Delivery (B8):

- **[B] One workflow, `.github/workflows/deploy.yml`:** lint, format check, test and build on every push and PR; upload and deploy to Pages only on `main`. Pages must be set to "GitHub Actions" in the repo settings once.

## 2026-12-19 · Track A, ready for Phase 2

- **[A] `src/panels/index.ts` exports `ConversationPanel({ view })`, `WorkspacePanel({ view })` and `ContextMeter({ view, windowSize })`** per CONTRACTS.md §5, plus `Term` (§6). Each is a one-line wrapper (`Panels.tsx`); tested against Track B's real `reducePlayback`/`resolveView`.
- **[A] Panels no longer render their own titles**, since the shell gives each panel a visible h2. The workspace's step title is now an h3 and its block labels ("Reasoning", "Tool call", "Result", "Change") are h4, so the heading outline reads h1 → h2 panel → h3 step → h4 block.

## 2026-12-19 · Phase 2 (Track B)

- **[B] `App.tsx` now uses Alex's panels (`src/panels`), sections (`src/sections`) and the real `trace`.** `src/shell/StubPanels.tsx` and its CSS are deleted. `App` still takes an optional `trace` prop, so tests can pass a different one.
- **[B] App integration tests run on the real trace:** all 19 main steps and both branches (W1 8 steps, W2 2 steps), for the loop-diagram stage check and every enter/exit path.
- **[B] The comparison wrapper is a plain `div`.** `ChatbotVsAgent` already renders its own labelled `<section>`, so the shell's extra region duplicated it.
- **[B] New test: Esc on an open `<Term>` closes the definition and stays in the branch;** the next Esc leaves the branch. Confirms `<Term>`'s `stopPropagation` and the shell's `window` listener work together.
- **[B] Phone controls made compact:** below 60rem the sticky bar is three rows (Previous / Play / Next, then step count and speed, then the scrubber) instead of four, about 135px rather than 190px on a 360 × 740 screen. Checked with headless Chrome in a 360px iframe, because Chrome clamps headless windows to about 500px wide.

## 2026-12-24 · Phase 3 (Track B)

- **[B] Diff colours fixed for AA, not just toned down.** The old dark diff backgrounds failed AA for syntax-coloured code (purple keywords on `#14532d` were 3.35:1), and light orange numbers on `#fee2e2` were 4.11:1. New values: light `--diff-add-bg: #e6f9ec`, `--diff-del-bg: #fdecec`; dark `--diff-add-bg: #1a3326`, `--diff-del-bg: #3b1d1d`. Every pairing is now 4.8:1 or better.
- **[B] Light `--color-tool-call` darkened from #b45309 to #a34a08** so orange code stays AA on the red diff tint (5.19:1) and on every surface. It still reads as the same orange.
- **[B] The contrast test now also checks diff backgrounds** against every colour drawn on them: `--text`, `--text-muted`, and the reasoning, tool-call and tool-result colours used for syntax.
- **[B] Loop diagram capped at 24rem (was 30rem):** about 213px tall instead of about 267px on desktop, so the panels sit higher.
- **[B] The "Speed" label is visually hidden below 60rem.** At two-digit steps it crowded "Step 16 of 19" on a 360px screen. It still names the speed group for screen readers.
- **[B] 360 × 740 check:** a headless Chrome sweep in a true 360px iframe covered all 19 main steps, all 10 branch steps, both returns to the anchor and the comparison (32 states). No horizontal overflow or element past the edge; the sticky controls are 145px (20% of the screen).
- **[B] Motion check:** every animation in both tracks uses `var(--motion-duration)` or is switched off under `prefers-reduced-motion`, as is the conversation auto-scroll. The "dimmed panels" seen in a Phase 2 screenshot were the 200ms card fade-in caught mid-way; with reduced motion forced, every panel renders fully opaque.
- **[B] Lighthouse accessibility: 100** (target 95+). Lighthouse 13.9.1 via `npx`, against the production build served by `vite preview`: step 1 with the mobile and desktop presets, and step 9 (diff and What-if toggle) in light and dark. No failing audits. Lighthouse checks only the page as loaded, so the 360px sweep and the App tests cover the other states. Lighthouse was not added to `package.json`.
