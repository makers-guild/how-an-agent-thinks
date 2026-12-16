# Project: How an Agent Thinks (interactive explainer)

A single-page interactive explainer that shows, step by step, what an AI coding agent does when given a task: reading context, planning, calling tools, looking at results, recovering from a failure and finishing. Aimed at non-specialists, such as managers and colleagues new to agentic development, and good enough for developers to share.

## How to use this file

1. Create an empty folder, for example `how-an-agent-thinks`, and run `git init` inside it.
2. Save this file in that folder as `SPEC.md`.
3. Open a terminal in the folder, run `claude`, and paste the kick-off prompt below.

## Kick-off prompt (paste into Claude Code)

```
Read SPEC.md in full. It is the source of truth for this project.

Before writing any code, switch to plan mode and:
1. Ask me up to 5 clarifying questions about anything ambiguous in the spec.
2. Draft the full scripted trace (every step's text, tool call and result)
   as data in docs/TRACE-DRAFT.md so I can review the story before any UI
   is built.
3. Propose an implementation plan as numbered phases and write it to
   docs/PLAN.md. Wait for my approval.

Rules for the whole project:
- Do not add features that are not in SPEC.md. Suggest additions and wait
  for my agreement.
- Keep the story accurate: don't make the agent seem magical or more
  capable than it is.
- After each phase: run the build, then stop and summarise what changed.
- Keep a running log of key decisions in docs/DECISIONS.md.
```

---

## SPEC

### Problem

People hear "agentic AI" and either imagine magic or assume it's just a chatbot. The key difference, a loop of plan, act, observe and adjust using real tools, is easy to show and hard to explain in words. This page makes the loop visible.

### Audience and tone

Curious non-specialists first, developers second. Plain English, short sentences, no hype. Each technical term has a hover/tap definition.

### The scenario (scripted, no live AI calls)

The agent is asked: *"The 'calculate discount' test is failing. Please fix it."* in a small fictional shopping-basket codebase.

The trace should cover roughly these steps (refine in the trace draft):

1. **Request arrives.** The user's message enters the context window.
2. **Reads project instructions.** Loads a CLAUDE.md-style file with conventions.
3. **Makes a plan.** Short bullet plan shown as the agent's reasoning.
4. **Tool call: run tests.** Shows the command and the failing output.
5. **Tool call: read file.** Opens the discount function.
6. **Forms a hypothesis.** "The discount is applied before tax instead of after."
7. **Tool call: edit file.** Shows a small diff.
8. **Tool call: run tests again.** One test still fails: an edge case it missed.
9. **Adjusts.** Reads the test, realises the 0% discount case, fixes it.
10. **Tool call: run tests.** All pass.
11. **Summarises.** Explains what changed and why, and suggests a follow-up.

The failure in step 8 is essential. It shows the loop, not a straight line.

### Layout

Three panels, stacking vertically on mobile:

1. **Conversation:** what the user sees.
2. **Agent's workspace:** the current step: reasoning, tool call and result, styled like a terminal or editor as appropriate.
3. **Context window meter:** a bar that fills as files, outputs and messages are added, with a breakdown on hover. A short note explains why context is limited and why that matters.

Above the panels, a **loop diagram** (Plan → Act → Observe → Adjust) highlights the current stage as you step through.

### Controls

- Step forward / back, Play / Pause, speed control, and a progress scrubber.
- Keyboard shortcuts (arrow keys, space).
- A **"What if?" toggle** at two points that shows an alternative branch:
  - "What if the agent didn't run the tests again?" (it would claim success while the bug remained).
  - "What if there were no project instructions?" (it uses the wrong test command first).
- A **"Chatbot vs agent"** comparison at the end: the same request answered by a plain chatbot (a code suggestion with no checking) next to the agent's verified result.

### Extra sections below the explainer

- "Five things that make agents work well": clear instructions, good tests, small tasks, human review, and permission boundaries. Two or three sentences each.
- A short glossary.
- "Try it yourself": a link to Claude Code's docs.

### Design direction

- Clean, editorial and diagrammatic, like a high-quality interactive article.
- Consistent colour coding: one colour each for reasoning, tool calls, tool results, and user messages.
- Smooth but restrained motion; respects `prefers-reduced-motion`.
- Light and dark mode.
- Accessible: everything reachable by keyboard, step changes announced to screen readers, code blocks readable at mobile widths with horizontal scrolling inside the block.

### Tech

- Vite + TypeScript (React optional, choose and justify in DECISIONS.md).
- The whole trace lives in one typed data file (e.g. `src/trace.ts`) so steps can be edited without touching UI code.
- No external API calls; it must work offline once loaded.
- Deployed to GitHub Pages using GitHub Actions.

### Acceptance criteria

- A first-time visitor can step through the whole trace in under 3 minutes and understand the loop without reading the extra sections.
- The loop diagram always highlights the correct stage for the current step.
- The context meter grows with each step and the breakdown adds up.
- Both "What if?" branches can be entered and exited without losing your place.
- Works on a phone in portrait orientation.
- Lighthouse accessibility score of 95 or above.

### Out of scope

Live AI calls, user-supplied tasks, accounts. (A "live mode" using the user's own API key could be a later stretch goal.)

### README must include

A one-paragraph pitch, a GIF stepping through the loop, the live link, who it's for, how to edit the trace, and a "How this was built with Claude Code" section.
