// [A] Small dev fixture: 3 main steps and one 2-step branch.
// Lets Track B build and test the engine and shell before src/trace/trace.ts exists.
// Content is a cut-down version of docs/TRACE-DRAFT.md; it is not the real story.
import type { Trace } from '../trace/types'

export const fixture: Trace = {
  request: "The 'calculate discount' test is failing. Please fix it.",
  contextWindowTokens: 200_000,
  steps: [
    {
      id: 's01',
      title: 'Request arrives',
      stage: 'task',
      message: {
        role: 'user',
        text: "The 'calculate discount' test is failing. Please fix it.",
      },
      workspace: [
        {
          kind: 'caption',
          text: "Your message is added to the agent's {term:context-window}, along with its own instructions and tool list.",
        },
      ],
      contextAdded: [
        { category: 'system', label: 'System instructions and tool definitions', tokens: 12_000 },
        { category: 'user', label: 'User message', tokens: 30 },
      ],
      srSummary: 'Task in. The user asks the agent to fix a failing test.',
    },
    {
      id: 's02',
      title: 'Project instructions are already loaded',
      stage: 'task',
      workspace: [
        {
          kind: 'file',
          path: 'CLAUDE.md',
          language: 'md',
          code: '# Shopping basket: notes for Claude\n- Run unit tests with `npm run test:unit`.\n- VAT is charged on the price after any discount.',
          highlightLines: [2, 2],
        },
      ],
      contextAdded: [{ category: 'instructions', label: 'CLAUDE.md', tokens: 450 }],
      srSummary: "The project's instruction file is in the agent's context.",
    },
    {
      id: 's03',
      title: 'Tool call: run the tests',
      stage: 'act',
      workspace: [
        { kind: 'toolCall', tool: 'Bash', input: 'npm run test:unit' },
        {
          kind: 'terminal',
          lines: [
            '× calculate discount: takes 10% off before adding VAT',
            'Tests  1 failed | 11 passed (12)',
          ],
        },
      ],
      contextAdded: [
        { category: 'toolCall', label: 'Run tests', tokens: 40 },
        { category: 'toolResult', label: 'Test output', tokens: 620 },
      ],
      srSummary: 'Act. The agent runs the unit tests and one fails.',
    },
  ],
  branches: [
    {
      id: 'w1',
      question: 'What if there were no project instructions?',
      anchorStepId: 's02',
      replacesFrom: 'anchor',
      steps: [
        {
          id: 'w1-01',
          title: 'Guesses the test command',
          stage: 'act',
          workspace: [
            { kind: 'reasoning', text: 'No instructions, so I will try the usual command.' },
            { kind: 'toolCall', tool: 'Bash', input: 'npm test' },
          ],
          contextAdded: [
            { category: 'reasoning', label: 'Reasoning', tokens: 90 },
            { category: 'toolCall', label: 'Run tests', tokens: 30 },
          ],
          srSummary: 'Act. Without instructions, the agent guesses npm test.',
        },
        {
          id: 'w1-02',
          title: 'Wrong test suite',
          stage: 'observe',
          workspace: [
            {
              kind: 'terminal',
              lines: ['> playwright test', "Error: browserType.launch: Executable doesn't exist"],
            },
          ],
          contextAdded: [{ category: 'toolResult', label: 'Test output', tokens: 480 }],
          srSummary: 'Observe. That command runs the browser tests, which fail to start.',
        },
      ],
      lesson: 'Clear project instructions save the agent, and you, time.',
    },
  ],
  comparison: {
    chatbotAnswer:
      "I can't see your code, but this usually happens when discount and tax are applied in the wrong order.",
    agentResultStepId: 's03',
    rows: [
      { label: 'Saw your code?', chatbot: 'No', agent: 'Yes' },
      { label: 'Ran anything?', chatbot: 'No', agent: 'Yes' },
    ],
    fairnessNote:
      'A chatbot given the code can give a better answer. The agent can also check its own work.',
  },
}
