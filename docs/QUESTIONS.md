# Clarifying questions (plan mode, step 1)

Five questions from reading SPEC.md. Each one has the default the plan currently assumes, so work can start before they are answered. Change the default by editing this file and logging the answer in `docs/DECISIONS.md`.

## Q1. The "before tax / after tax" bug in the spec is wrong as written. OK to reword it?

The spec's hypothesis is "the discount is applied before tax instead of after". With a **percentage** discount and a **percentage** tax, the order makes no difference to the total (100 × 0.9 × 1.2 = 100 × 1.2 × 0.9 = 108). A real agent reading that code would not find a bug there, so the story would be inaccurate.

**Default:** the buggy code takes the discount off *after* tax has been added, and works the discount out from the pre-tax price (`subtotal + tax − subtotal × 10%`). That gives £110 instead of £108, so the customer pays tax on money they didn't spend. The hypothesis becomes: "The discount comes off after tax is added, so tax is charged on the full price. It should come off first." Details are in `docs/TRACE-DRAFT.md`.

## Q2. Context meter: real scale or magnified?

A real context window is about 200,000 tokens. This whole task uses about 16,500, so at true scale the bar only moves from about 6% to about 8%. That is honest but hard to see.

**Default:** show the true scale with a labelled number ("16,500 of 200,000 tokens"), plus a second, full-width **"what's in it"** stacked bar that shows the mix (instructions, files, tool output, conversation). The mix bar visibly changes every step. We will not show a fake small window.

## Q3. React or plain TypeScript?

The spec leaves this open.

**Default:** React 18 + TypeScript on Vite. Two people are building in parallel, and React's component props give us a clear, typed seam between the two halves (see `docs/CONTRACTS.md`). Bundle size is still small for a single page. To be confirmed and logged in DECISIONS.md at Phase 0.

## Q4. How do the "What if?" branches end?

**Default:** a branch is a side trip. You enter it from a toggle on the step where it starts, step through 3 to 8 branch steps, see a short "lesson" card, then return to exactly the step you left. Branches never rejoin the main story further on, which keeps "don't lose your place" simple to guarantee.

## Q5. Who owns what?

**Default:** Alex owns the story, the three panels' content views and the sections below the explainer (Spec A). Matt owns the app shell, playback engine, controls, loop diagram, theming, accessibility plumbing and deployment (Spec B). Both own the contracts in `docs/CONTRACTS.md`, which are frozen at the end of Phase 0. Swap if you prefer: the two specs are written so either person can pick up either half.
