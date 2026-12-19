# How an agent thinks

People hear "agentic AI" and picture either magic or a chatbot. The real difference is a loop: the agent **plans, acts with real tools, observes the results and adjusts**, until the job is done. This interactive page makes that loop visible. You watch an AI coding agent fix a failing test in a small shopping-basket project, step by step: what it reads, what it runs, what it gets wrong, and how it checks itself. No live AI is involved. The story is scripted and grounded in how tools like Claude Code really work, including the mistakes.

**Live site:** https://makers-guild.github.io/how-an-agent-thinks/

![Stepping through the agent loop: the loop diagram highlights each stage while the conversation, workspace and context window update](docs/how-an-agent-thinks.gif)

## Who it's for

- **Curious non-specialists first:** managers, colleagues and anyone new to agentic development who wants to understand what an agent actually does. It uses plain English, and every technical term has a hover or tap definition.
- **Developers second:** a quick, shareable way to explain the plan, act, observe, adjust loop, the context window, and why tests and good instructions matter.

It is designed so a first-time visitor can step through the whole story in under three minutes.

## What's on the page

- **Loop diagram:** Plan → Act → Observe → Adjust, highlighting where the agent is.
- **Three panels:** the conversation (what you'd see), the agent's workspace (its reasoning, tool calls and results), and a context window meter that fills as files and output pile up.
- **Two "What if?" side trips:** what happens with no project instructions, and what happens if the agent doesn't re-run the tests.
- **Chatbot vs agent:** the same request answered both ways, side by side.
- **Below the explainer:** five things that make agents work well, a glossary, and links to try Claude Code yourself.

Controls: Previous / Next, Play / Pause, speed, and a scrubber. Keyboard: ← → to step, Space to play or pause, Home / End, Esc to leave a side trip. It works offline once loaded, in light and dark mode, and on a phone in portrait.

## How to edit the story

The whole story lives in one typed data file: **`src/trace/trace.ts`**. You can change the wording without touching any UI code.

- **Steps** are in `trace.steps`, in order. Each has a `title`, a loop `stage` (`task`, `plan`, `act`, `observe`, `adjust` or `done`), an optional conversation `message`, the `workspace` content (captions, reasoning, tool calls, terminal output, files, diffs) and `contextAdded` (what goes into the context window, with illustrative token counts).
- **"What if?" branches** are in `trace.branches`. Each has the step it starts from (`anchorStepId`), its own `steps` and a closing `lesson`.
- **The chatbot vs agent comparison** is in `trace.comparison`.
- **The fictional code** the agent works on (CLAUDE.md, `pricing.ts`, the test file and diffs) is at the top of the file as plain text.
- **Glossary terms:** write `{term:context-window}` in any text to get a hover definition, or `{term:tool|tools}` to show different words. Definitions live in `src/trace/terms.ts`.
- **Sections below the explainer:** the wording is in `src/sections/content.ts`.

Then run `npm test`. The data tests catch most mistakes: missing fields, unknown terms, token counts that don't add up, and the story's maths (they check the buggy and fixed code really give £110, £108 and £120). To see any step on its own while you edit, run `npm run dev` and open `/how-an-agent-thinks/playground.html`.

## Running it locally

Needs Node 20 or later.

```bash
npm install
npm run dev          # local dev server at http://localhost:5173/how-an-agent-thinks/
npm test             # unit and integration tests (Vitest)
npm run build        # type-check and production build into dist/
npm run lint         # oxlint
npm run format       # Prettier
```

Every push to `main` is linted, tested, built and deployed to GitHub Pages by `.github/workflows/deploy.yml`.

Built with Vite, React 19 and TypeScript. There are no runtime dependencies beyond React, and no network calls.

## How this was built with Claude Code

This is a [Makers Guild](https://github.com/makers-guild) innovation idea, built by two people working at the same time, each with their own Claude Code session.

1. **One spec, then a plan.** We started from a single spec (`SPEC.md`) and a kick-off prompt that asked Claude Code to work in plan mode first. That meant asking clarifying questions, drafting the whole story as data for review (`docs/TRACE-DRAFT.md`) and proposing phases (`docs/PLAN.md`) before writing any code.
2. **Claude kept the story honest.** While planning, Claude spotted that the spec's bug ("discount applied before tax instead of after") isn't a real bug, because a percentage discount gives the same total either way. It reworked the scenario so the maths really fails (see `docs/QUESTIONS.md`). The "don't make the agent seem magical" rule shaped the rest of the story too, including the agent's own mistake at step 11.
3. **Split into two specs.** The plan divided the work into two halves of roughly equal size with almost no overlap:
   - **Track A, story, panels and content** (`SPEC-A-story-and-panels.md`): the trace, the three panels, glossary terms, the comparison and the sections below.
   - **Track B, engine, shell and delivery** (`SPEC-B-engine-and-shell.md`): playback, controls, keyboard and screen-reader support, the loop diagram, What-if UI, theming and deployment.
4. **Contracts first.** `docs/CONTRACTS.md` fixed the shared pieces up front: the trace types, the `StepView` object the engine passes to the panels, the panel props, design token names and which files each track owns. Each track built against a small fixture and stub panels, so neither had to wait for the other. When the halves met, they fitted together with only small adjustments.
5. **Small, checked steps.** Each Claude Code session worked one section at a time, ran the build and tests, then stopped for a human to try it before committing. Decisions were logged as they happened in `docs/DECISIONS.md`.

## Project docs

| File | What it is |
|---|---|
| `SPEC.md` | The original product spec |
| `SPEC-A-story-and-panels.md`, `SPEC-B-engine-and-shell.md` | The two parallel build specs |
| `docs/CONTRACTS.md` | The interfaces shared between the two tracks |
| `docs/TRACE-DRAFT.md` | The story as first drafted for review |
| `docs/PLAN.md` | Phases and how the work was split |
| `docs/QUESTIONS.md` | Clarifying questions and the defaults chosen |
| `docs/DECISIONS.md` | Running log of decisions |

## Try it yourself

- [Claude Code overview](https://code.claude.com/docs/en/overview)
- [Quickstart: your first change](https://code.claude.com/docs/en/quickstart)
