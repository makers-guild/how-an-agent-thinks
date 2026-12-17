// [A] Trace data types. Frozen contract: see docs/CONTRACTS.md §2.
// Changes need a PR reviewed by the other track and a line in docs/DECISIONS.md.

export type LoopStage = 'task' | 'plan' | 'act' | 'observe' | 'adjust' | 'done'

export type ContextCategory =
  | 'system' // system instructions and tool definitions
  | 'instructions' // CLAUDE.md
  | 'user' // user messages
  | 'reasoning' // agent's own reasoning text
  | 'toolCall'
  | 'toolResult'
  | 'agent' // agent's messages to the user

export interface ContextItem {
  category: ContextCategory
  label: string // shown in the meter breakdown, e.g. "Test output"
  tokens: number // illustrative, whole number, > 0
}

export type WorkspaceBlock =
  | { kind: 'caption'; text: string }
  | { kind: 'reasoning'; text: string; bullets?: string[] }
  | { kind: 'toolCall'; tool: 'Bash' | 'Read' | 'Edit'; input: string }
  | { kind: 'terminal'; lines: string[] } // tool result, terminal style
  | {
      kind: 'file'
      path: string
      language: 'ts' | 'md' | 'json'
      code: string
      highlightLines?: [number, number]
    } // tool result, editor style
  | { kind: 'diff'; path: string; diff: string } // unified diff text
  | { kind: 'narration'; text: string } // e.g. "The next morning..."

export interface ConversationMessage {
  role: 'user' | 'agent'
  text: string // may contain {term:id} markers, see contract 6
}

export interface Step {
  id: string // "s01".."s19", "w1-01".., "w2-01".. ; stable, never reused
  title: string // short heading, e.g. "Sees the failure"
  stage: LoopStage
  message?: ConversationMessage // appended to the conversation when reached
  workspace: WorkspaceBlock[] // what the workspace panel shows for this step
  contextAdded: ContextItem[] // may be empty
  srSummary: string // announced on arrival; no step numbers, the engine adds them
}

export interface Branch {
  id: 'w1' | 'w2'
  question: string // toggle label, e.g. "What if there were no project instructions?"
  anchorStepId: string // main step where the toggle appears and where exit returns to
  /**
   * w1: "anchor" (branch history excludes the anchor itself)
   * w2: "afterAnchor" (branch history includes the anchor)
   */
  replacesFrom: 'anchor' | 'afterAnchor'
  steps: Step[]
  lesson: string // shown on the branch's final card
}

export interface Comparison {
  chatbotAnswer: string // markdown-ish, rendered by [A]
  agentResultStepId: string // step whose diff is reused
  rows: { label: string; chatbot: string; agent: string }[]
  fairnessNote: string
}

export interface Trace {
  request: string
  contextWindowTokens: number // 200_000
  steps: Step[] // main story, in order
  branches: Branch[]
  comparison: Comparison
}
