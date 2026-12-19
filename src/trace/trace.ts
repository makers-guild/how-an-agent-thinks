// [A] The story. Source: docs/TRACE-DRAFT.md (approved draft).
// Edit text here freely; the UI reads everything from this file.
// Token counts are illustrative and labelled as such on the page.
import type { Trace } from './types'

// ---------------------------------------------------------------------------
// The fictional shopping-basket codebase
// ---------------------------------------------------------------------------

const CLAUDE_MD = `# Shopping basket: notes for Claude
- TypeScript. Prices are pounds as numbers; always round with roundToPence().
- Run unit tests with \`npm run test:unit\`. (\`npm test\` runs the slow browser suite.)
- VAT is charged on the price after any discount.
- Keep changes small; don't refactor unrelated code.`

const PRICING_BEFORE = `import { roundToPence } from "./money";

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
}`

const PRICING_TEST = `import { calculateTotal } from "./pricing";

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
});`

const FIRST_FIX_DIFF = ` export function calculateTotal(subtotal: number, discountPercent: number): number {
-  const withTax = subtotal * (1 + VAT_RATE);
-  if (discountPercent === 0) return roundToPence(withTax);
-
-  const discount = subtotal * (discountPercent / 100);
-  return roundToPence(withTax - discount);
+  if (discountPercent === 0) return roundToPence(subtotal);
+
+  const discounted = subtotal * (1 - discountPercent / 100);
+  return roundToPence(discounted * (1 + VAT_RATE));
 }`

const FINAL_FIX_DIFF = ` export function calculateTotal(subtotal: number, discountPercent: number): number {
-  if (discountPercent === 0) return roundToPence(subtotal);
-
   const discounted = subtotal * (1 - discountPercent / 100);
   return roundToPence(discounted * (1 + VAT_RATE));
 }`

const PACKAGE_JSON_SCRIPTS = `{
  "name": "shop",
  "scripts": {
    "test": "playwright test",
    "test:unit": "vitest run",
    "build": "tsc && vite build"
  }
}`

const REQUEST = "The 'calculate discount' test is failing. Please fix it."

// ---------------------------------------------------------------------------
// The trace
// ---------------------------------------------------------------------------

export const trace: Trace = {
  request: REQUEST,
  contextWindowTokens: 200_000,

  steps: [
    {
      id: 's01',
      title: 'Request arrives',
      stage: 'task',
      message: { role: 'user', text: REQUEST },
      workspace: [
        {
          kind: 'caption',
          text: "Your message is added to the {term:agent|agent's} {term:context-window}. So are its own instructions and the list of {term:tool|tools} it is allowed to use.",
        },
      ],
      contextAdded: [
        { category: 'system', label: 'System instructions and tool definitions', tokens: 12_000 },
        { category: 'user', label: 'Your message', tokens: 30 },
      ],
      srSummary: 'Task in. The user asks the agent to fix a failing test.',
    },
    {
      id: 's02',
      title: 'Project instructions are already loaded',
      stage: 'task',
      workspace: [
        {
          kind: 'caption',
          text: 'Claude Code loads {term:claude-md} automatically at the start of a session. It tells the agent how this project works, including which test command to use.',
        },
        {
          kind: 'file',
          path: 'CLAUDE.md',
          language: 'md',
          code: CLAUDE_MD,
          highlightLines: [3, 4],
        },
      ],
      contextAdded: [
        { category: 'instructions', label: 'Project instructions (CLAUDE.md)', tokens: 450 },
      ],
      srSummary: "The project's instruction file is in the agent's context.",
    },
    {
      id: 's03',
      title: 'Makes a plan',
      stage: 'plan',
      workspace: [
        {
          kind: 'reasoning',
          text: 'Plan:',
          bullets: [
            'Run the unit tests to see exactly what fails.',
            'Read the code that test covers.',
            'Make the smallest fix that makes sense.',
            'Run the tests again to check nothing else broke.',
          ],
        },
      ],
      contextAdded: [{ category: 'reasoning', label: 'Plan', tokens: 110 }],
      srSummary: 'Plan. The agent writes a four-point plan.',
    },
    {
      id: 's04',
      title: 'Tool call: run the tests',
      stage: 'act',
      workspace: [
        { kind: 'toolCall', tool: 'Bash', input: 'npm run test:unit' },
        {
          kind: 'caption',
          text: 'This is a {term:tool-call}: the agent asks to run a command. Depending on your {term:permission|permission settings}, Claude Code may ask you to approve it first.',
        },
      ],
      contextAdded: [{ category: 'toolCall', label: 'Run unit tests', tokens: 40 }],
      srSummary: 'Act. The agent runs the unit tests.',
    },
    {
      id: 's05',
      title: 'Sees the failure',
      stage: 'observe',
      workspace: [
        {
          kind: 'terminal',
          lines: [
            ' ❯ src/basket/pricing.test.ts (3 tests | 1 failed)',
            '   ✓ adds VAT when there is no discount (0%)',
            '   × calculate discount: takes 10% off before adding VAT',
            '   ✓ rounds to the nearest penny',
            ' ✓ src/basket/basket.test.ts (9 tests)',
            '',
            ' FAIL  calculate discount: takes 10% off before adding VAT',
            ' AssertionError: expected 110 to be 108',
            '  ❯ src/basket/pricing.test.ts:9:34',
            '',
            ' Tests  1 failed | 11 passed (12)',
          ],
        },
        {
          kind: 'caption',
          text: 'The output comes back as a {term:tool-result}. One {term:unit-test} fails: it expected £108 and got £110.',
        },
      ],
      contextAdded: [{ category: 'toolResult', label: 'Test output (1 failing)', tokens: 620 }],
      srSummary: 'Observe. One test fails: expected 108, got 110.',
    },
    {
      id: 's06',
      title: 'Tool call: read the file',
      stage: 'act',
      workspace: [{ kind: 'toolCall', tool: 'Read', input: 'src/basket/pricing.ts' }],
      contextAdded: [{ category: 'toolCall', label: 'Read pricing.ts', tokens: 30 }],
      srSummary: 'Act. The agent opens the pricing code.',
    },
    {
      id: 's07',
      title: 'Reads the code',
      stage: 'observe',
      workspace: [
        {
          kind: 'file',
          path: 'src/basket/pricing.ts',
          language: 'ts',
          code: PRICING_BEFORE,
          highlightLines: [10, 14],
        },
      ],
      contextAdded: [{ category: 'toolResult', label: 'pricing.ts contents', tokens: 380 }],
      srSummary: 'Observe. The agent reads calculateTotal.',
    },
    {
      id: 's08',
      title: 'Forms a hypothesis',
      stage: 'plan',
      workspace: [
        { kind: 'caption', text: 'The agent forms a {term:hypothesis} about the cause.' },
        {
          kind: 'reasoning',
          text: "The discount comes off after VAT is added, and it's worked out from the pre-VAT price. So VAT is charged on the full £100: 120 − 10 = 110. CLAUDE.md says VAT is charged after the discount. Taking 10% off first gives 90 × 1.2 = 108, which matches the test.",
        },
      ],
      contextAdded: [{ category: 'reasoning', label: 'Hypothesis', tokens: 150 }],
      srSummary: 'Plan. The agent thinks VAT is being charged on the full price.',
    },
    {
      id: 's09',
      title: 'Tool call: edit the file',
      stage: 'act',
      workspace: [
        { kind: 'toolCall', tool: 'Edit', input: 'src/basket/pricing.ts' },
        { kind: 'diff', path: 'src/basket/pricing.ts', diff: FIRST_FIX_DIFF },
        {
          kind: 'caption',
          text: 'The change is shown as a {term:diff}: lines starting with − were removed, lines starting with + were added.',
        },
        { kind: 'terminal', lines: ['Edited src/basket/pricing.ts'] },
      ],
      contextAdded: [
        { category: 'toolCall', label: 'Edit pricing.ts', tokens: 260 },
        { category: 'toolResult', label: 'Edit confirmed', tokens: 20 },
      ],
      srSummary: 'Act. The agent edits calculateTotal to take the discount off first.',
    },
    {
      id: 's10',
      title: 'Tool call: run the tests again',
      stage: 'act',
      workspace: [{ kind: 'toolCall', tool: 'Bash', input: 'npm run test:unit' }],
      contextAdded: [{ category: 'toolCall', label: 'Run unit tests', tokens: 40 }],
      srSummary: 'Act. The agent runs the tests again.',
    },
    {
      id: 's11',
      title: 'Two tests now fail',
      stage: 'observe',
      workspace: [
        {
          kind: 'terminal',
          lines: [
            ' ❯ src/basket/pricing.test.ts (3 tests | 2 failed)',
            '   × adds VAT when there is no discount (0%)',
            '   ✓ calculate discount: takes 10% off before adding VAT',
            '   × rounds to the nearest penny',
            '',
            ' FAIL  adds VAT when there is no discount (0%)',
            ' AssertionError: expected 100 to be 120',
            ' FAIL  rounds to the nearest penny',
            ' AssertionError: expected 19.99 to be 23.99',
            '',
            ' Tests  2 failed | 10 passed (12)',
          ],
        },
        {
          kind: 'caption',
          text: 'The original {term:unit-test|test} passes now, but the fix broke something else. This is why the agent checks.',
        },
      ],
      contextAdded: [{ category: 'toolResult', label: 'Test output (2 failing)', tokens: 700 }],
      srSummary: 'Observe. The discount test passes, but two tests with no discount now fail.',
    },
    {
      id: 's12',
      title: 'Adjusts',
      stage: 'adjust',
      workspace: [
        {
          kind: 'reasoning',
          text: 'Both failures have a 0% discount, and both are missing VAT. My edit changed the 0% shortcut to return the subtotal without VAT. Let me read the tests to be sure what they expect.',
        },
      ],
      contextAdded: [{ category: 'reasoning', label: 'Rethink', tokens: 120 }],
      srSummary: 'Adjust. The agent notices both failures are the 0% case.',
    },
    {
      id: 's13',
      title: 'Tool call: read the test',
      stage: 'act',
      workspace: [{ kind: 'toolCall', tool: 'Read', input: 'src/basket/pricing.test.ts' }],
      contextAdded: [{ category: 'toolCall', label: 'Read pricing.test.ts', tokens: 30 }],
      srSummary: 'Act. The agent opens the test file.',
    },
    {
      id: 's14',
      title: 'Reads the test',
      stage: 'observe',
      workspace: [
        {
          kind: 'file',
          path: 'src/basket/pricing.test.ts',
          language: 'ts',
          code: PRICING_TEST,
          highlightLines: [4, 6],
        },
      ],
      contextAdded: [{ category: 'toolResult', label: 'pricing.test.ts contents', tokens: 520 }],
      srSummary: 'Observe. The test expects £120 for £100 with no discount.',
    },
    {
      id: 's15',
      title: 'Decides on a simpler fix',
      stage: 'adjust',
      workspace: [
        {
          kind: 'reasoning',
          text: "With a 0% discount, subtotal × (1 − 0 ÷ 100) is just the subtotal, so the general formula already handles it. The special case isn't needed. Remove it rather than patch it.",
        },
      ],
      contextAdded: [{ category: 'reasoning', label: 'New approach', tokens: 130 }],
      srSummary: 'Adjust. The agent decides to remove the 0% special case.',
    },
    {
      id: 's16',
      title: 'Tool call: edit the file',
      stage: 'act',
      workspace: [
        { kind: 'toolCall', tool: 'Edit', input: 'src/basket/pricing.ts' },
        { kind: 'diff', path: 'src/basket/pricing.ts', diff: FINAL_FIX_DIFF },
        { kind: 'terminal', lines: ['Edited src/basket/pricing.ts'] },
      ],
      contextAdded: [
        { category: 'toolCall', label: 'Edit pricing.ts', tokens: 180 },
        { category: 'toolResult', label: 'Edit confirmed', tokens: 20 },
      ],
      srSummary: 'Act. The agent removes the special case.',
    },
    {
      id: 's17',
      title: 'Tool call: run the tests',
      stage: 'act',
      workspace: [{ kind: 'toolCall', tool: 'Bash', input: 'npm run test:unit' }],
      contextAdded: [{ category: 'toolCall', label: 'Run unit tests', tokens: 40 }],
      srSummary: 'Act. The agent runs the tests a third time.',
    },
    {
      id: 's18',
      title: 'All tests pass',
      stage: 'observe',
      workspace: [
        {
          kind: 'terminal',
          lines: [
            ' ✓ src/basket/pricing.test.ts (3 tests)',
            ' ✓ src/basket/basket.test.ts (9 tests)',
            '',
            ' Tests  12 passed (12)',
          ],
        },
      ],
      contextAdded: [{ category: 'toolResult', label: 'Test output (all passing)', tokens: 450 }],
      srSummary: 'Observe. All 12 tests pass.',
    },
    {
      id: 's19',
      title: 'Summarises',
      stage: 'done',
      message: {
        role: 'agent',
        text: "Fixed. The discount was taken off after VAT was added, so VAT was charged on the full price. calculateTotal now takes the discount off first, then adds VAT, as CLAUDE.md says. My first fix broke the 0% case (it dropped VAT); the tests caught that and I removed the special case instead. All 12 unit tests pass. I only changed src/basket/pricing.ts. Suggested follow-up: add tests for a 100% discount and for values over 100, which the function doesn't reject today. Please review the diff before merging.",
      },
      workspace: [
        {
          kind: 'caption',
          text: 'The agent reports what it changed, what went wrong along the way, and what a person should check.',
        },
      ],
      contextAdded: [{ category: 'agent', label: 'Summary to you', tokens: 180 }],
      srSummary: 'Done. The agent explains the fix and suggests a follow-up.',
    },
  ],

  branches: [
    {
      id: 'w1',
      question: 'What if there were no project instructions?',
      anchorStepId: 's02',
      replacesFrom: 'anchor',
      lesson:
        'Same starting point, but five extra steps and almost 1,000 tokens spent on a detour before the real work began. It might also have asked to install browsers it didn’t need. Clear project instructions save the agent, and you, time.',
      steps: [
        {
          id: 'w1-01',
          title: 'No project instructions',
          stage: 'task',
          workspace: [
            {
              kind: 'caption',
              text: "No {term:claude-md} this time. The agent only has the user's message and its general instructions.",
            },
          ],
          contextAdded: [],
          srSummary: 'Task in. This time there is no project instruction file.',
        },
        {
          id: 'w1-02',
          title: 'Makes a plan',
          stage: 'plan',
          workspace: [
            {
              kind: 'reasoning',
              text: 'Plan:',
              bullets: [
                'Run the tests (probably `npm test`).',
                'Read the code that test covers.',
                'Make the smallest fix that makes sense.',
                'Run the tests again to check nothing else broke.',
              ],
            },
          ],
          contextAdded: [{ category: 'reasoning', label: 'Plan', tokens: 110 }],
          srSummary: 'Plan. The agent plans to run npm test, its best guess.',
        },
        {
          id: 'w1-03',
          title: 'Tool call: guesses the test command',
          stage: 'act',
          workspace: [{ kind: 'toolCall', tool: 'Bash', input: 'npm test' }],
          contextAdded: [{ category: 'toolCall', label: 'Run npm test', tokens: 30 }],
          srSummary: 'Act. The agent runs npm test.',
        },
        {
          id: 'w1-04',
          title: 'Wrong test suite',
          stage: 'observe',
          workspace: [
            {
              kind: 'terminal',
              lines: [
                '> playwright test',
                '',
                "Error: browserType.launch: Executable doesn't exist",
                'Run "npx playwright install" to download browsers.',
                '',
                '  0 passed, 24 did not run',
              ],
            },
          ],
          contextAdded: [{ category: 'toolResult', label: 'Browser test error', tokens: 480 }],
          srSummary: 'Observe. That command runs the browser tests, which fail to start.',
        },
        {
          id: 'w1-05',
          title: 'Adjusts',
          stage: 'adjust',
          workspace: [
            {
              kind: 'reasoning',
              text: "That's the browser test suite, not the unit tests. Installing browsers would be slow and wasn't asked for. Let me check which test scripts exist.",
            },
          ],
          contextAdded: [{ category: 'reasoning', label: 'Rethink', tokens: 90 }],
          srSummary: 'Adjust. The agent realises it ran the wrong tests.',
        },
        {
          id: 'w1-06',
          title: 'Tool call: read package.json',
          stage: 'act',
          workspace: [{ kind: 'toolCall', tool: 'Read', input: 'package.json' }],
          contextAdded: [{ category: 'toolCall', label: 'Read package.json', tokens: 30 }],
          srSummary: 'Act. The agent opens package.json to find the test scripts.',
        },
        {
          id: 'w1-07',
          title: 'Finds the right script',
          stage: 'observe',
          workspace: [
            {
              kind: 'file',
              path: 'package.json',
              language: 'json',
              code: PACKAGE_JSON_SCRIPTS,
              highlightLines: [5, 5],
            },
          ],
          contextAdded: [{ category: 'toolResult', label: 'package.json contents', tokens: 310 }],
          srSummary: 'Observe. The unit tests run with npm run test:unit.',
        },
        {
          id: 'w1-08',
          title: 'Tool call: run the unit tests',
          stage: 'act',
          workspace: [
            { kind: 'toolCall', tool: 'Bash', input: 'npm run test:unit' },
            {
              kind: 'caption',
              text: "Now it's back on track, where the main story was at step 4.",
            },
          ],
          contextAdded: [{ category: 'toolCall', label: 'Run unit tests', tokens: 40 }],
          srSummary: 'Act. The agent runs the right tests, back where the main story was.',
        },
      ],
    },
    {
      id: 'w2',
      question: "What if the agent didn't run the tests again?",
      anchorStepId: 's09',
      replacesFrom: 'afterAnchor',
      lesson:
        'The agent sounded sure, but it never checked. Running the tests is what turned a confident guess into a verified fix.',
      steps: [
        {
          id: 'w2-01',
          title: 'Claims success',
          stage: 'done',
          message: {
            role: 'agent',
            text: 'Fixed. The discount now comes off before VAT, so a 10% voucher on £100 gives £108.',
          },
          workspace: [
            {
              kind: 'caption',
              text: 'The agent stops here and reports success without running the tests.',
            },
          ],
          contextAdded: [{ category: 'agent', label: 'Summary to you', tokens: 40 }],
          srSummary: 'Done. The agent says it is fixed, without checking.',
        },
        {
          id: 'w2-02',
          title: 'The next morning',
          stage: 'done',
          workspace: [
            {
              kind: 'narration',
              text: "The next morning, the {term:ci} build fails: 'adds VAT when there is no discount (0%)', expected 120, got 100. Had it shipped, customers without a voucher would have paid no VAT.",
            },
          ],
          contextAdded: [],
          srSummary: 'The next morning, the build fails on the 0% discount case.',
        },
      ],
    },
  ],

  comparison: {
    chatbotAnswer: `I can't see your code, but this usually happens when the discount and tax are applied in the wrong order. Try something like:

\`\`\`ts
function calculateDiscount(price, discount) {
  return price - price * discount;
}
\`\`\`

Make sure the discount is a decimal (0.1, not 10).`,
    agentResultStepId: 's16',
    rows: [
      {
        label: 'Saw your code?',
        chatbot: 'No, unless you paste it in',
        agent: 'Yes, it read the files',
      },
      { label: 'Ran anything?', chatbot: 'No', agent: 'Yes, the tests, 3 times' },
      { label: 'Caught its own mistake?', chatbot: 'No way to', agent: 'Yes, at step 11' },
      {
        label: 'Fits your project?',
        chatbot: 'Generic guess (and assumes decimals, but this code uses 10 for 10%)',
        agent: 'Follows CLAUDE.md',
      },
      {
        label: "What's left for you",
        chatbot: 'Apply it, then test it yourself',
        agent: 'Review a checked diff',
      },
    ],
    fairnessNote:
      'A chatbot given the code can give a better answer. The difference is that the agent can check its own work by running things.',
  },
}
