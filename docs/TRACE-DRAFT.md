# Trace draft (plan mode, step 2)

This is the whole scripted story, written as data, for review before any UI is built. When approved, Alex turns it into `src/trace/trace.ts` using the types in `docs/CONTRACTS.md`. Nothing here calls a live AI.

- **Main story:** 19 steps. At about 8 seconds a step on Play, that is about 2 minutes 30 seconds, inside the 3-minute target.
- **Branches:** two "What if?" side trips, entered and exited without losing your place.
- **Ending:** a "Chatbot vs agent" comparison.
- **Spec change to approve:** the bug is worded the other way round from the spec, so that it is mathematically real (see `docs/QUESTIONS.md`, Q1).

Each step shows: **id**, **loop stage** (`task`, `plan`, `act`, `observe`, `adjust`, `done`), the **conversation** text (what the user sees, if anything), the **workspace** content (reasoning, tool call, tool result), the **context items** added (illustrative token counts) and a **screen-reader summary**.

Stages map to the loop diagram like this: `task` lights the "Task in" entry node, `done` lights the "Done" exit node, and the other four light their own box.

---

## The fictional codebase

A tiny shopping-basket project. Only the parts the agent touches are shown.

### `CLAUDE.md` (project instructions)

```md
# Shopping basket: notes for Claude
- TypeScript. Prices are pounds as numbers; always round with roundToPence().
- Run unit tests with `npm run test:unit`. (`npm test` runs the slow browser suite.)
- VAT is charged on the price after any discount.
- Keep changes small; don't refactor unrelated code.
```

### `src/basket/pricing.ts` (before)

```ts
import { roundToPence } from "./money";

export const VAT_RATE = 0.2;

/**
 * Total to charge for a basket, including VAT.
 * discountPercent: 0 to 100, from the customer's voucher.
 */
export function calculateTotal(subtotal: number, discountPercent: number): number {
  const withTax = subtotal * (1 + VAT_RATE);
  if (discountPercent === 0) return roundToPence(withTax);

  const discount = subtotal * (discountPercent / 100);
  return roundToPence(withTax - discount);
}
```

### `src/basket/pricing.test.ts`

```ts
import { calculateTotal } from "./pricing";

describe("calculateTotal", () => {
  it("adds VAT when there is no discount (0%)", () => {
    expect(calculateTotal(100, 0)).toBe(120);
  });

  it("calculate discount: takes 10% off before adding VAT", () => {
    expect(calculateTotal(100, 10)).toBe(108);
  });

  it("rounds to the nearest penny", () => {
    expect(calculateTotal(19.99, 0)).toBe(23.99);
  });
});
```

Check of the maths (worth keeping in the trace tests):

| Input | Buggy code | First fix | Final fix | Expected |
|---|---|---|---|---|
| £100, 0% | 120 ✓ | **100 ✗** | 120 ✓ | 120 |
| £100, 10% | **110 ✗** | 108 ✓ | 108 ✓ | 108 |
| £19.99, 0% | 23.99 ✓ | **19.99 ✗** | 23.99 ✓ | 23.99 |

Note: the first fix breaks *two* tests (both 0% cases), which is what the step 11 output shows.

---

## Main story

### 1. Request arrives · `task`
- **Conversation (user):** "The 'calculate discount' test is failing. Please fix it."
- **Workspace:** a short caption: "Your message is added to the agent's context window. So are its own instructions and the list of tools it is allowed to use."
- **Context added:** System instructions and tool definitions, 12,000 · User message, 30
- **SR summary:** "Step 1 of 19. Task in. The user asks the agent to fix a failing test."

### 2. Project instructions are already loaded · `task`
- **Workspace:** shows `CLAUDE.md` (above) in an editor style, with the caption: "Claude Code loads this file automatically at the start of a session. It tells the agent how this project works, including which test command to use."
- **Context added:** Project instructions (CLAUDE.md), 450
- **What if? toggle here:** "What if there were no project instructions?" (Branch W1)
- **SR summary:** "Step 2. The project's instruction file is in the agent's context."

### 3. Makes a plan · `plan`
- **Workspace (reasoning):**
  - Run the unit tests to see exactly what fails.
  - Read the code that test covers.
  - Make the smallest fix that makes sense.
  - Run the tests again to check nothing else broke.
- **Context added:** Agent reasoning, 110
- **SR summary:** "Step 3. Plan. The agent writes a four-point plan."

### 4. Tool call: run the tests · `act`
- **Workspace (tool call):** `Bash` · `npm run test:unit`
- **Caption:** "The agent asks to run a command. Depending on your settings, Claude Code may ask you to approve it first."
- **Context added:** Tool call, 40
- **SR summary:** "Step 4. Act. The agent runs the unit tests."

### 5. Sees the failure · `observe`
- **Workspace (tool result, terminal style):**
  ```
   ❯ src/basket/pricing.test.ts (3 tests | 1 failed)
     ✓ adds VAT when there is no discount (0%)
     × calculate discount: takes 10% off before adding VAT
     ✓ rounds to the nearest penny
   ✓ src/basket/basket.test.ts (9 tests)

   FAIL  calculate discount: takes 10% off before adding VAT
   AssertionError: expected 110 to be 108
    ❯ src/basket/pricing.test.ts:9:34

   Tests  1 failed | 11 passed (12)
  ```
- **Context added:** Tool result, 620
- **SR summary:** "Step 5. Observe. One test fails: expected 108, got 110."

### 6. Tool call: read the file · `act`
- **Workspace (tool call):** `Read` · `src/basket/pricing.ts`
- **Context added:** Tool call, 30
- **SR summary:** "Step 6. Act. The agent opens the pricing code."

### 7. Reads the code · `observe`
- **Workspace (tool result, editor style):** `pricing.ts` (before), lines 10 to 14 highlighted.
- **Context added:** Tool result (file contents), 380
- **SR summary:** "Step 7. Observe. The agent reads calculateTotal."

### 8. Forms a hypothesis · `plan`
- **Workspace (reasoning):** "The discount comes off *after* VAT is added, and it's worked out from the pre-VAT price. So VAT is charged on the full £100: 120 − 10 = 110. CLAUDE.md says VAT is charged after the discount. Taking 10% off first gives 90 × 1.2 = 108, which matches the test."
- **Context added:** Agent reasoning, 150
- **SR summary:** "Step 8. Plan. The agent thinks VAT is being charged on the full price."

### 9. Tool call: edit the file · `act`
- **Workspace (tool call, diff style):**
  ```diff
   export function calculateTotal(subtotal: number, discountPercent: number): number {
  -  const withTax = subtotal * (1 + VAT_RATE);
  -  if (discountPercent === 0) return roundToPence(withTax);
  -
  -  const discount = subtotal * (discountPercent / 100);
  -  return roundToPence(withTax - discount);
  +  if (discountPercent === 0) return roundToPence(subtotal);
  +
  +  const discounted = subtotal * (1 - discountPercent / 100);
  +  return roundToPence(discounted * (1 + VAT_RATE));
   }
  ```
- **Tool result:** "Edited src/basket/pricing.ts"
- **Caption:** none here. The slip on the `+  if (discountPercent === 0)` line is *not* pointed out yet; the reader finds it with the agent.
- **Context added:** Tool call (edit), 260 · Tool result, 20
- **What if? toggle here:** "What if the agent didn't run the tests again?" (Branch W2)
- **SR summary:** "Step 9. Act. The agent edits calculateTotal to take the discount off first."

### 10. Tool call: run the tests again · `act`
- **Workspace (tool call):** `Bash` · `npm run test:unit`
- **Context added:** Tool call, 40
- **SR summary:** "Step 10. Act. The agent runs the tests again."

### 11. Two tests now fail · `observe`
- **Workspace (tool result):**
  ```
   ❯ src/basket/pricing.test.ts (3 tests | 2 failed)
     × adds VAT when there is no discount (0%)
     ✓ calculate discount: takes 10% off before adding VAT
     × rounds to the nearest penny

   FAIL  adds VAT when there is no discount (0%)
   AssertionError: expected 100 to be 120
   FAIL  rounds to the nearest penny
   AssertionError: expected 19.99 to be 23.99

   Tests  2 failed | 10 passed (12)
  ```
- **Caption:** "The original test passes now, but the fix broke something else. This is why the agent checks."
- **Context added:** Tool result, 700
- **SR summary:** "Step 11. Observe. The discount test passes, but two tests with no discount now fail."

### 12. Adjusts · `adjust`
- **Workspace (reasoning):** "Both failures have a 0% discount, and both are missing VAT. My edit changed the 0% shortcut to return the subtotal without VAT. Let me read the tests to be sure what they expect."
- **Context added:** Agent reasoning, 120
- **SR summary:** "Step 12. Adjust. The agent notices both failures are the 0% case."

### 13. Tool call: read the test · `act`
- **Workspace (tool call):** `Read` · `src/basket/pricing.test.ts`
- **Context added:** Tool call, 30
- **SR summary:** "Step 13. Act. The agent opens the test file."

### 14. Reads the test · `observe`
- **Workspace (tool result, editor style):** `pricing.test.ts`, lines 4 to 6 highlighted.
- **Context added:** Tool result (file contents), 520
- **SR summary:** "Step 14. Observe. The test expects £120 for £100 with no discount."

### 15. Decides on a simpler fix · `adjust`
- **Workspace (reasoning):** "With a 0% discount, `subtotal * (1 - 0 / 100)` is just the subtotal, so the general formula already handles it. The special case isn't needed. Remove it rather than patch it."
- **Context added:** Agent reasoning, 130
- **SR summary:** "Step 15. Adjust. The agent decides to remove the 0% special case."

### 16. Tool call: edit the file · `act`
- **Workspace (tool call, diff style):**
  ```diff
   export function calculateTotal(subtotal: number, discountPercent: number): number {
  -  if (discountPercent === 0) return roundToPence(subtotal);
  -
     const discounted = subtotal * (1 - discountPercent / 100);
     return roundToPence(discounted * (1 + VAT_RATE));
   }
  ```
- **Tool result:** "Edited src/basket/pricing.ts"
- **Context added:** Tool call (edit), 180 · Tool result, 20
- **SR summary:** "Step 16. Act. The agent removes the special case."

### 17. Tool call: run the tests · `act`
- **Workspace (tool call):** `Bash` · `npm run test:unit`
- **Context added:** Tool call, 40
- **SR summary:** "Step 17. Act. The agent runs the tests a third time."

### 18. All tests pass · `observe`
- **Workspace (tool result):**
  ```
   ✓ src/basket/pricing.test.ts (3 tests)
   ✓ src/basket/basket.test.ts (9 tests)

   Tests  12 passed (12)
  ```
- **Context added:** Tool result, 450
- **SR summary:** "Step 18. Observe. All 12 tests pass."

### 19. Summarises · `done`
- **Conversation (agent):** "Fixed. The discount was taken off after VAT was added, so VAT was charged on the full price. `calculateTotal` now takes the discount off first, then adds VAT, as CLAUDE.md says. My first fix broke the 0% case (it dropped VAT); the tests caught that and I removed the special case instead. All 12 unit tests pass. I only changed `src/basket/pricing.ts`. **Suggested follow-up:** add tests for a 100% discount and for values over 100, which the function doesn't reject today. Please review the diff before merging."
- **Context added:** Agent message, 180
- **SR summary:** "Step 19 of 19. Done. The agent explains the fix and suggests a follow-up."

### Context totals (main story)

| Category | Tokens |
|---|---|
| System instructions and tool definitions | 12,000 |
| Project instructions | 450 |
| User message | 30 |
| Agent reasoning | 510 |
| Tool calls | 620 |
| Tool results | 2,710 |
| Agent message | 180 |
| **Total** | **16,500 of 200,000 (about 8%)** |

Figures are illustrative, rounded and labelled as such on the page. The trace tests must check that every step's breakdown sums to its total.

---

## Branch W1: "What if there were no project instructions?"

- **Anchor:** step 2. Entering replaces step 2 onwards with the branch; exiting returns to step 2.
- **Lesson card:** "Same starting point, but five extra steps and almost 1,000 tokens spent on a detour before the real work began. It might also have asked to install browsers it didn't need. Clear project instructions save the agent, and you, time."

| # | Stage | Workspace | Context added |
|---|---|---|---|
| W1.1 | `task` | Caption: "No CLAUDE.md this time. The agent only has the user's message and its general instructions." | none (CLAUDE.md is missing) |
| W1.2 | `plan` | Same plan as step 3, but: "Run the tests (probably `npm test`)." | Reasoning, 110 |
| W1.3 | `act` | `Bash` · `npm test` | Tool call, 30 |
| W1.4 | `observe` | `> playwright test` · `Error: browserType.launch: Executable doesn't exist` · `Run "npx playwright install" to download browsers.` · `0 passed, 24 did not run` | Tool result, 480 |
| W1.5 | `adjust` | "That's the browser test suite, not the unit tests. Installing browsers would be slow and wasn't asked for. Let me check which test scripts exist." | Reasoning, 90 |
| W1.6 | `act` | `Read` · `package.json` | Tool call, 30 |
| W1.7 | `observe` | `package.json` scripts: `"test": "playwright test"`, `"test:unit": "vitest run"`, `"build": "tsc && vite build"` | Tool result, 310 |
| W1.8 | `act` | `Bash` · `npm run test:unit`, caption "Now it's back on track, where the main story was at step 4." | Tool call, 40 |

The detour (W1.3 to W1.7) adds 940 tokens. W1 covers in 8 steps what the main story does in 3 (steps 2 to 4). Alex to confirm the lesson wording once the numbers are final in `trace.ts`.

## Branch W2: "What if the agent didn't run the tests again?"

- **Anchor:** step 9 (after the first edit). Exiting returns to step 9.
- **Lesson card:** "The agent sounded sure, but it never checked. Running the tests is what turned a confident guess into a verified fix."

| # | Stage | Content | Context added |
|---|---|---|---|
| W2.1 | `done` | **Conversation (agent):** "Fixed. The discount now comes off before VAT, so a 10% voucher on £100 gives £108." | Agent message, 40 |
| W2.2 | `done` | **Narration, styled as a later event:** "The next morning, the CI build fails: 'adds VAT when there is no discount (0%)', expected 120, got 100. Had it shipped, customers without a voucher would have paid no VAT." | none |

---

## Ending: Chatbot vs agent

Same request, side by side.

**Plain chatbot** (no access to the code, no tools):

> "I can't see your code, but this usually happens when the discount and tax are applied in the wrong order. Try something like:
> ```ts
> function calculateDiscount(price, discount) {
>   return price - price * discount;
> }
> ```
> Make sure the discount is a decimal (0.1, not 10)."

**Agent:** the final diff from step 16, plus "12 of 12 tests passing".

| | Chatbot | Agent |
|---|---|---|
| Saw your code? | No, unless you paste it in | Yes, it read the files |
| Ran anything? | No | Yes, the tests, 3 times |
| Caught its own mistake? | No way to | Yes, at step 11 |
| Fits your project? | Generic guess (and assumes decimals, but this code uses 10 for 10%) | Follows CLAUDE.md |
| What's left for you | Apply it, then test it yourself | Review a checked diff |

Fairness note shown under the table: "A chatbot given the code can give a better answer. The difference is that the agent can check its own work by running things."
