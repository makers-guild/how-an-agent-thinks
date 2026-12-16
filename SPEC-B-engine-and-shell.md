# Spec B: Engine, shell and delivery

**Owner:** Matt · **Partner track:** `SPEC-A-story-and-panels.md` (Alex)
**Parent spec:** `SPEC.md` (whole-project source of truth) · **Shared interfaces:** `docs/CONTRACTS.md`

## Kick-off prompt (paste into Claude Code)

```
Read SPEC-B-engine-and-shell.md in full. It is the source of truth for my
half of this project. Also read SPEC.md for the overall product and
docs/CONTRACTS.md for the interfaces shared with Alex's half.

I own only the files marked [B] in docs/CONTRACTS.md. Never edit files
marked [A]; if something there needs to change, tell me and I'll raise it
with Alex. Until Alex's panels land, build against src/dev/fixture.ts and
simple stub panels that render the StepView as plain text.

Work through the phases in this spec in order.

Rules:
- Do not add features that are not in SPEC.md or this spec. Suggest
  additions and wait for my agreement.
- Keep the story accurate: don't make the agent seem magical or more
  capable than it is.
- Do not change anything in docs/CONTRACTS.md without asking me first.
- After each phase: run the build and tests, then stop and summarise.
- Log key decisions in docs/DECISIONS.md, prefixed with [B].
```

## What this half delivers

Everything the visitor **does**: moving through the story, the loop diagram that shows where they are, the What-if side trips, the page frame, and getting it live. This half decides **which step is showing** and hands Alex's panels a `StepView`.

## In scope

### B1. Scaffold and tooling
- Vite + React + TypeScript (strict), Vitest, ESLint, Prettier. `npm run build`, `npm test`, `npm run dev`.
- Folder layout from CONTRACTS.md §1, `tokens.css` with the frozen variable names.
- No runtime network calls: fonts and any assets are bundled, so it works offline once loaded.

### B2. Playback engine (`src/engine/`)
- Reducer for `PlaybackState` and `PlaybackAction` per CONTRACTS.md §3.
- `resolveView(state, trace)` producing `StepView`, including the correct `history` for branches (see `replacesFrom` in §2).
- Branch rules: entering stores `returnTo`; exiting (button, Esc, or finishing the lesson) restores exactly that main step; `seek` from inside a branch leaves the branch. Branch toggles are only offered on their anchor step.
- Play advances every `8 s / speed`, pauses at the end of the main story, at each branch's lesson card, and when the user interacts with a What-if toggle.
- Moving past the last main step sets `atComparison`.
- Unit tests for every action, including: enter a branch, step, go back past its start, exit, and confirm the position is unchanged.

### B3. Controls (`src/shell/ControlsBar.tsx`)
- Previous, Play/Pause, Next, speed (0.5×, 1×, 1.5×, 2×), and a scrubber across the main story with stage-coloured ticks.
- Shows "Step 7 of 19" (or "What if 3 of 8" in a branch).
- All controls are real buttons or a native range input with labels.

### B4. Keyboard and screen readers
- ← / → step, Space play/pause, Home / End, Esc exits a branch. Shortcuts don't fire while focus is in a text field; Space doesn't scroll the page when it toggles play.
- A polite live region announces "Step N of M. <current.srSummary>" on every step change.
- Visible focus styles everywhere; logical tab order.

### B5. Loop diagram (`src/shell/LoopDiagram.tsx`)
- Plan → Act → Observe → Adjust loop, with a "Task in" entry and "Done" exit, as accessible SVG.
- Highlights the node for `current.stage`. This must be correct on every step, including branch steps (a test drives every step and checks the highlighted node).
- Restrained transition between nodes; none under reduced motion.

### B6. What-if UI (`src/shell/WhatIf*.tsx`)
- The toggle on the anchor step, worded with `branch.question`.
- While in a branch: a clear banner ("What if… you're on a side trip") with an exit button, and the lesson card at the end with "Back to the story".

### B7. Layout and theming (`src/shell/`, `src/styles/`)
- Loop diagram above three panels: Conversation, Agent's workspace, Context meter. Side by side on wide screens, stacked in portrait on phones, with controls always reachable (sticky on mobile).
- Values for every token in `tokens.css`, light and dark, with a theme toggle that defaults to the system setting.
- The four story colours pass WCAG AA contrast for text in both themes.
- `prefers-reduced-motion` sets `--motion-duration: 0ms` and disables auto-scroll animation.
- Shows Alex's `ChatbotVsAgent` when `atComparison`, and `ExplainerSections` below the explainer.
- Routes `?playground` to Alex's playground in dev builds only, and `?step=<id>` to a main step.

### B8. Delivery
- GitHub Actions workflow: install, lint, test, build, deploy to GitHub Pages (correct `base` path in Vite config).
- Note: there is no remote yet. Write the workflow; the deploy job runs once the repo is pushed to the `makers-guild` org.

### B9. Quality gates
- Lighthouse accessibility 95 or above (record the score in DECISIONS.md).
- Works on a phone in portrait (test in device emulation at 360 × 740 and on one real phone).
- A timed walkthrough by someone new finishes the main story in under 3 minutes.

## Out of scope for this half (Alex owns these)

The trace content and its types, context calculation, what each panel renders, terms and glossary, the comparison and the sections below, README and GIF.

## Phases for this half

1. **Phase 0 (with Alex):** B1 scaffold, `engine/types.ts`, token names. Agree contracts.
2. **Phase 1:** B2 engine + tests → B7 layout with stub panels → B3 controls → B4 keyboard and live region → B5 loop diagram → B6 What-if UI → B8 workflow.
3. **Phase 2 (with Alex):** swap in real panels and `trace.ts`; integration walkthrough.
4. **Phase 3:** motion and theme polish, B9 quality gates, deploy and share the live link with Alex for the README.

## Done when

- All [B] tests pass; build passes.
- The loop diagram matches the stage on every step (tested).
- Both branches can be entered and exited from their anchors without losing your place (tested).
- Keyboard-only and screen-reader walkthroughs work end to end.
- Lighthouse accessibility is 95+ and the page works on a phone in portrait.
- The site deploys from GitHub Actions to GitHub Pages.
