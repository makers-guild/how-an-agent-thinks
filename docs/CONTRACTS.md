# Shared contracts between Spec A (Alex) and Spec B (Matt)

These are the only things both halves depend on. Agree them together in Phase 0, commit them, then treat them as **frozen**. Any change after that is a small PR that the other person reviews before merge, with a line in `docs/DECISIONS.md`.

Owner tags: **[A]** Alex writes and maintains it, **[B]** Matt writes and maintains it. The other person reads it and does not edit it.

## 1. Folder and file ownership

```
src/
  main.tsx                    [B]
  App.tsx                     [B]  composes everything; the only file that imports both halves
  trace/
    types.ts                  [A]  contract 2, frozen after Phase 0
    trace.ts                  [A]  the story data
    context.ts                [A]  contract 4: computeContext()
    terms.ts                  [A]  glossary data, contract 6
    trace.test.ts             [A]  data integrity tests
  engine/
    types.ts                  [B]  contract 3, frozen after Phase 0
    playback.ts               [B]  reducer and resolveSequence()
    usePlayback.ts            [B]  React hook wrapping the reducer
    playback.test.ts          [B]
  shell/                      [B]  layout, ControlsBar, LoopDiagram, WhatIfToggle, LiveRegion, ThemeToggle
  panels/                     [A]  ConversationPanel, WorkspacePanel, ContextMeter, Term
  sections/                   [A]  ChatbotVsAgent, FiveThings, Glossary, TryItYourself
  styles/
    tokens.css                [B]  contract 5
    global.css                [B]
  dev/
    fixture.ts                [A]  3-step trace used by both while trace.ts is unfinished
    PanelsPlayground.tsx      [A]  /?playground route for building panels without the engine
public/                       [B]
.github/workflows/            [B]
README.md, docs/README-GIF    [A]
docs/DECISIONS.md             both, append only, prefix entries with [A] or [B]
```

Rule: if you need to touch a file the other person owns, ask in a PR comment or the team chat instead.

## 2. Trace data types: `src/trace/types.ts` [A]

```ts
export type LoopStage = "task" | "plan" | "act" | "observe" | "adjust" | "done";

export type ContextCategory =
  | "system"        // system instructions and tool definitions
  | "instructions"  // CLAUDE.md
  | "user"          // user messages
  | "reasoning"     // agent's own reasoning text
  | "toolCall"
  | "toolResult"
  | "agent";        // agent's messages to the user

export interface ContextItem {
  category: ContextCategory;
  label: string;        // shown in the meter breakdown, e.g. "Test output"
  tokens: number;       // illustrative, whole number, > 0
}

export type WorkspaceBlock =
  | { kind: "caption"; text: string }
  | { kind: "reasoning"; text: string; bullets?: string[] }
  | { kind: "toolCall"; tool: "Bash" | "Read" | "Edit"; input: string }
  | { kind: "terminal"; lines: string[] }                       // tool result, terminal style
  | { kind: "file"; path: string; language: "ts" | "md" | "json";
      code: string; highlightLines?: [number, number] }        // tool result, editor style
  | { kind: "diff"; path: string; diff: string }                // unified diff text
  | { kind: "narration"; text: string };                        // e.g. "The next morning..."

export interface ConversationMessage {
  role: "user" | "agent";
  text: string;         // may contain {term:id} markers, see contract 6
}

export interface Step {
  id: string;           // "s01".."s19", "w1-01".., "w2-01".. ; stable, never reused
  title: string;        // short heading, e.g. "Sees the failure"
  stage: LoopStage;
  message?: ConversationMessage;   // appended to the conversation when reached
  workspace: WorkspaceBlock[];     // what the workspace panel shows for this step
  contextAdded: ContextItem[];     // may be empty
  srSummary: string;               // announced on arrival; no step numbers, the engine adds them
}

export interface Branch {
  id: "w1" | "w2";
  question: string;     // toggle label, e.g. "What if there were no project instructions?"
  anchorStepId: string; // main step where the toggle appears and where exit returns to
  replacesFrom: "anchor" | "afterAnchor";
                        // w1: "anchor" (branch history excludes the anchor itself)
                        // w2: "afterAnchor" (branch history includes the anchor)
  steps: Step[];
  lesson: string;       // shown on the branch's final card
}

export interface Comparison {
  chatbotAnswer: string;            // markdown-ish, rendered by [A]
  agentResultStepId: string;        // step whose diff is reused
  rows: { label: string; chatbot: string; agent: string }[];
  fairnessNote: string;
}

export interface Trace {
  request: string;
  contextWindowTokens: number;      // 200_000
  steps: Step[];                    // main story, in order
  branches: Branch[];
  comparison: Comparison;
}
```

## 3. Playback types: `src/engine/types.ts` [B]

```ts
import type { Step } from "../trace/types";

export type Position =
  | { mode: "main"; index: number }                                  // 0-based into trace.steps
  | { mode: "branch"; branchId: "w1" | "w2"; index: number;          // 0-based into branch.steps
      returnTo: number };                                            // main index to restore on exit

export interface PlaybackState {
  position: Position;
  playing: boolean;
  speed: 0.5 | 1 | 1.5 | 2;      // multiplier on the base step duration (8 s)
  atComparison: boolean;          // true once the user moves past the last main step
}

export type PlaybackAction =
  | { type: "next" } | { type: "prev" }
  | { type: "seek"; index: number }              // main story only; leaves any branch
  | { type: "play" } | { type: "pause" } | { type: "togglePlay" }
  | { type: "setSpeed"; speed: PlaybackState["speed"] }
  | { type: "enterBranch"; branchId: "w1" | "w2" }
  | { type: "exitBranch" };

/** Everything the panels need, derived from state + trace. Built by [B], consumed by [A]. */
export interface StepView {
  current: Step;
  history: Step[];          // every step up to and including current, in the order the
                            // reader experienced it (main steps before a branch, then branch steps)
  stepNumber: number;       // 1-based, for display
  stepCount: number;        // length of the current track (19, or branch length)
  inBranch: boolean;
}

/** [B] implements. Pure. */
export declare function resolveView(state: PlaybackState, trace: import("../trace/types").Trace): StepView;
```

`history` is the key hand-off: the conversation panel renders messages from it, and the context meter totals it.

## 4. Context calculation: `src/trace/context.ts` [A]

```ts
import type { ContextCategory, ContextItem, Step } from "./types";

export interface ContextSnapshot {
  total: number;
  windowSize: number;
  byCategory: Record<ContextCategory, number>;   // all categories present, zero if unused
  items: ContextItem[];                           // in order added, for the hover breakdown
  addedThisStep: ContextItem[];
}

/** Pure. sum(byCategory) === total is a tested invariant. */
export declare function computeContext(history: Step[], windowSize: number): ContextSnapshot;
```

## 5. Panel component props [A], mounted by [B]

```ts
// src/panels/index.ts
export function ConversationPanel(props: { view: StepView }): JSX.Element;
export function WorkspacePanel(props: { view: StepView }): JSX.Element;
export function ContextMeter(props: { view: StepView; windowSize: number }): JSX.Element;

// src/sections/index.ts
export function ChatbotVsAgent(props: { trace: Trace }): JSX.Element;
export function ExplainerSections(): JSX.Element;   // Five things + Glossary + Try it yourself
```

Rules for panels:
- Panels are **stateless about playback**. They never import from `src/engine/` except the `StepView` type, and never dispatch actions.
- Panels fill the box they are given (width and height 100%) and handle their own internal scrolling. The shell owns outer layout and breakpoints.
- Panels do not announce step changes. The shell's live region does that, using `current.srSummary`.
- Motion inside panels uses `var(--motion-duration)`, which the shell sets to `0ms` under `prefers-reduced-motion`.

## 6. Terms and the `{term:id}` marker [A]

- `src/trace/terms.ts` exports `TERMS: Record<string, { term: string; definition: string }>`.
- Any text in the trace or sections may contain `{term:context-window}`, rendered by `<Term id="context-window">` as an accessible hover/tap/focus definition.
- `<Term>` is exported from `src/panels/Term.tsx` so the shell [B] can also use it (e.g. in the loop diagram's labels).

## 7. Design tokens: `src/styles/tokens.css` [B]

Names are frozen in Phase 0; values can change freely.

```css
:root {
  /* the four story colours, used everywhere for the same meaning */
  --color-user: ...;
  --color-reasoning: ...;
  --color-tool-call: ...;
  --color-tool-result: ...;
  /* meter-only categories */
  --color-system: ...;
  --color-instructions: ...;
  --color-agent: ...;
  /* surfaces and text */
  --bg: ...; --surface: ...; --surface-code: ...; --text: ...; --text-muted: ...; --border: ...;
  --diff-add-bg: ...; --diff-del-bg: ...;
  /* type and motion */
  --font-body: ...; --font-mono: ...;
  --motion-duration: 200ms;
  --radius: ...; --space-1..--space-6: ...;
}
[data-theme="dark"] { /* same names */ }
```

Panels and sections use only these variables for colour, never raw hex values. That is what keeps light and dark mode and the colour coding consistent across both halves.

## 8. URL and keyboard

- **[B]** owns all keyboard shortcuts (←, →, Space, Home, End, Esc to exit a branch). Panels must not bind global keys.
- **[B]** owns the URL: `?step=s07` deep-links to a main step; `?playground` shows Alex's panel playground in dev builds only.
