// [A] Glossary. Contract: docs/CONTRACTS.md §6.
// Use in any trace or section text as {term:id} (shows `term`) or {term:id|shown text}.
// Plain English, one or two short sentences, no hype.

export interface TermEntry {
  term: string
  definition: string
}

export const TERMS: Record<string, TermEntry> = {
  agent: {
    term: 'agent',
    definition:
      'An AI that works in a loop: it plans, uses tools to act, looks at the results and adjusts, until the task is done or it needs you.',
  },
  'context-window': {
    term: 'context window',
    definition:
      "Everything the AI can 'see' at once: instructions, your messages, files it has read and the output of commands it ran. It has a fixed size.",
  },
  token: {
    term: 'token',
    definition:
      'The unit AI models count text in. A token is roughly three-quarters of an English word.',
  },
  tool: {
    term: 'tool',
    definition:
      'An action the agent is allowed to take, such as reading a file, editing a file or running a command.',
  },
  'tool-call': {
    term: 'tool call',
    definition:
      'The agent asking to use one of its tools, for example "run npm run test:unit". The tool does the work, not the AI itself.',
  },
  'tool-result': {
    term: 'tool result',
    definition:
      'What comes back from a tool call, such as test output or a file’s contents. It is added to the context window for the agent to read.',
  },
  'claude-md': {
    term: 'CLAUDE.md',
    definition:
      'A plain text file of project notes that Claude Code reads at the start of every session: how to run tests, conventions, things to avoid.',
  },
  'unit-test': {
    term: 'unit test',
    definition:
      'A small automated check that one piece of code gives the right answer, for example "£100 with 10% off plus VAT is £108".',
  },
  diff: {
    term: 'diff',
    definition:
      'A view of a change to a file: removed lines are marked with a minus, added lines with a plus.',
  },
  ci: {
    term: 'CI',
    definition:
      'Continuous integration: a server that automatically builds the project and runs all its tests whenever code changes.',
  },
  hypothesis: {
    term: 'hypothesis',
    definition:
      'A best guess about what’s wrong, which the agent then tests by changing the code and checking.',
  },
  permission: {
    term: 'permission',
    definition:
      'Limits on what the agent may do without asking you, such as running commands or editing files. You choose how strict they are.',
  },
}
