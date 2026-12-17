# How an agent thinks

An interactive explainer that steps through what an AI coding agent does when given a task. Work in progress: see `SPEC.md` and `docs/PLAN.md`.

The full README (pitch, GIF, live link, how to edit the trace) is written in Track A, task A10.

## Getting started

Needs Node 20 or later.

```bash
npm install
npm run dev          # local dev server
npm test             # unit tests (Vitest)
npm run build        # type-check and production build into dist/
npm run lint         # oxlint
npm run format       # Prettier
```

## Who works on what

- **Track A (Alex):** `SPEC-A-story-and-panels.md`
- **Track B (Matt):** `SPEC-B-engine-and-shell.md`
- **Shared contracts:** `docs/CONTRACTS.md`. Only edit files your track owns.
