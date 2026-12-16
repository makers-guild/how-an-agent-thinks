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
