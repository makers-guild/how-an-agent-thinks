// [A] Text for the sections below the explainer. Edit freely; {term:id} markers become definitions.

export const FIVE_THINGS: { title: string; text: string }[] = [
  {
    title: 'Clear instructions',
    text: 'A short {term:claude-md} file telling the agent how the project works saves it from guessing. In the "no project instructions" side trip, it took five extra steps just to find the right test command.',
  },
  {
    title: 'Good tests',
    text: "Tests are how an agent checks its own work. At step 11 they caught a mistake the agent's first fix had introduced, before anyone else saw it.",
  },
  {
    title: 'Small tasks',
    text: 'A focused request like "fix this failing test" keeps the {term:context-window} for what matters and makes the result easy to check. Big, vague tasks give the agent more room to wander.',
  },
  {
    title: 'Human review',
    text: 'The agent ends by saying what it changed and asking you to review the {term:diff}. Agents can sound sure and still be wrong: the "didn\'t run the tests again" side trip shows what that looks like.',
  },
  {
    title: 'Permission boundaries',
    text: "You decide what the agent may do without asking, such as editing files or running commands. {term:permission|Permissions} keep risky actions, like installing software, your call rather than the agent's.",
  },
]

export const TRY_IT = {
  text: 'Claude Code is the agent this page is modelled on. It runs in your terminal, your editor, the desktop app or the browser. Start with a small, well-tested task, and read its plan and changes as it works.',
  links: [
    { label: 'Claude Code overview', href: 'https://code.claude.com/docs/en/overview' },
    { label: 'Quickstart: your first change', href: 'https://code.claude.com/docs/en/quickstart' },
  ],
}
