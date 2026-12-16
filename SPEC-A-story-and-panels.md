# Spec A: Story, panels and content

**Owner:** Alex · **Partner track:** `SPEC-B-engine-and-shell.md` (Matt)
**Parent spec:** `SPEC.md` (whole-project source of truth) · **Shared interfaces:** `docs/CONTRACTS.md`

## Kick-off prompt (paste into Claude Code)

```
Read SPEC-A-story-and-panels.md in full. It is the source of truth for my
half of this project. Also read SPEC.md for the overall product and
docs/CONTRACTS.md for the interfaces shared with Matt's half.

I own only the files marked [A] in docs/CONTRACTS.md. Never edit files
marked [B]; if something there needs to change, tell me and I'll raise it
with Matt.

Work through the phases in this spec in order. Use the approved story in
docs/TRACE-DRAFT.md as the content for src/trace/trace.ts.

Rules:
- Do not add features that are not in SPEC.md or this spec. Suggest
  additions and wait for my agreement.
- Keep the story accurate: don't make the agent seem magical or more
  capable than it is.
- Do not change anything in docs/CONTRACTS.md without asking me first.
- After each phase: run the build and tests, then stop and summarise.
- Log key decisions in docs/DECISIONS.md, prefixed with [A].
```

## What this half delivers

Everything the visitor **reads**: the story, the three panels that show it, and the sections around it. Matt's half decides **which step is showing** and gives this half a `StepView`; this half decides **what that step looks like**.

## In scope

### A1. The trace (`src/trace/trace.ts`, `src/trace/types.ts`)
- Types exactly as in CONTRACTS.md §2 (written by you in Phase 0).
- The full main story (19 steps), branches W1 and W2, and the comparison, from the approved `docs/TRACE-DRAFT.md`.
- A 3-step dev fixture in `src/dev/fixture.ts` with one 2-step branch, committed in Phase 0 so Matt can start.

### A2. Trace integrity tests (`src/trace/trace.test.ts`)
- Step ids are unique and stable; every branch anchor exists in the main story.
- Every step has at least one workspace block and a non-empty `srSummary`.
- Every token count is a positive whole number.
- The worked maths table in TRACE-DRAFT.md holds (test `calculateTotal` before, first fix and final fix as tiny functions in the test file).
- Glossary: every `{term:id}` in any text exists in `TERMS`.

### A3. Context calculation (`src/trace/context.ts`)
- `computeContext()` per CONTRACTS.md §4. Pure, tested.
- Invariants tested: the total never goes down along the main story; `byCategory` sums to `total` at every step and every branch step.

### A4. Workspace panel (`src/panels/WorkspacePanel.tsx`)
- Renders every `WorkspaceBlock` kind: caption, reasoning (with bullets), tool call (tool name badge plus input), terminal, file (line numbers, highlighted range), diff (added and removed lines), narration.
- Colour coding from tokens: reasoning, tool call and tool result each use their story colour.
- Code blocks scroll horizontally **inside the block** at mobile widths; the page never scrolls sideways.
- Light syntax colouring for `ts`, `md`, `json`, done with a small local function or a tiny dependency that works offline. Log the choice.

### A5. Conversation panel (`src/panels/ConversationPanel.tsx`)
- Chat-style list of `message`s from `view.history`. User and agent messages are visually distinct and use `--color-user` for the user.
- Scrolls to the newest message when it arrives (no animation under reduced motion).
- In a branch, branch messages appear after the messages before the anchor, matching `history`.

### A6. Context meter (`src/panels/ContextMeter.tsx`)
- True-scale bar: "16,500 of 200,000 tokens (8%)".
- Full-width "what's in it" stacked bar by category, coloured from tokens.
- Breakdown on hover **and** on focus/tap: each item with its label and tokens, and what was added this step highlighted. The numbers shown must add up to the total.
- A short note (2 or 3 sentences) on why context is limited and why it matters, with `{term:context-window}`.
- Small "figures are illustrative" label.

### A7. Terms (`src/panels/Term.tsx`, `src/trace/terms.ts`)
- `<Term id>` shows a definition on hover, keyboard focus and tap; dismiss with Esc or tapping elsewhere; works with screen readers (`aria-describedby` or a disclosure pattern; log which).
- Terms at minimum: agent, context window, token, tool call, tool result, CLAUDE.md, test, diff, CI, hypothesis, permission.

### A8. Chatbot vs agent (`src/sections/ChatbotVsAgent.tsx`)
- Two columns side by side on desktop, stacked on mobile, from `trace.comparison`. Reuses the diff renderer from A4 for the agent's side.
- Includes the comparison table and the fairness note.
- Exported for Matt to show when `atComparison` is true.

### A9. Sections below the explainer (`src/sections/`)
- "Five things that make agents work well": clear instructions, good tests, small tasks, human review, permission boundaries. Two or three sentences each, linking back to the story moments that show them (e.g. W1 for instructions, step 11 for tests).
- Glossary: renders `TERMS` as a list.
- "Try it yourself": link to the Claude Code docs. Check the current URL with a web search when writing it.

### A10. README and GIF
- One-paragraph pitch, GIF stepping through the loop, live link (from Matt once deployed), who it's for, **how to edit the trace**, and "How this was built with Claude Code", including how the work was split into two specs.

### A11. Panel playground (`src/dev/PanelsPlayground.tsx`)
- A dev-only page (Matt routes `?playground` to it) that renders all three panels for any step of the fixture or the real trace, with simple next/previous buttons. This lets you build panels before the engine exists. Not shipped in the production bundle.

## Out of scope for this half (Matt owns these)

App shell and layout, playback state, controls, keyboard shortcuts, the loop diagram, What-if toggles and branch banners, live region announcements, theming tokens' values, light/dark switch, deployment, Lighthouse tuning.

## Phases for this half

1. **Phase 0 (with Matt):** `types.ts`, `fixture.ts`. Agree contracts.
2. **Phase 1:** A3 context + tests → A4 workspace panel in playground → A5 conversation → A6 meter → A1 full `trace.ts` + A2 tests.
3. **Phase 2 (with Matt):** integration walkthrough, fix issues in your panels.
4. **Phase 3:** A7 terms → A8 comparison → A9 sections → A10 README and GIF.

## Done when

- All [A] tests pass; build passes.
- In the playground, every step of the real trace and both branches renders without layout breaks at 360 px and 1280 px wide, in light and dark.
- The meter's breakdown adds up at every step (tested, and visible on hover).
- Every technical term in the visible text has a working definition.
- README covers every item the parent spec lists.
