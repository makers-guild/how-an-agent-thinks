// [B] Temporary stand-ins for Alex's panels and sections (CONTRACTS.md §5), with the same
// props, so the shell can be built and tested first. Plain text only. Phase 2 deletes this
// file and App.tsx imports from src/panels and src/sections instead.
import type { StepView } from '../engine/types'
import type { Trace, WorkspaceBlock } from '../trace/types'

/** Shows {term:context-window} markers as plain words until <Term> exists. */
function plain(text: string): string {
  return text.replace(/\{term:([^}]+)\}/g, (_, id: string) => id.replace(/-/g, ' '))
}

function blockText(block: WorkspaceBlock): string {
  switch (block.kind) {
    case 'caption':
    case 'narration':
      return plain(block.text)
    case 'reasoning':
      return [plain(block.text), ...(block.bullets ?? []).map((b) => `• ${plain(b)}`)].join('\n')
    case 'toolCall':
      return `${block.tool}: ${block.input}`
    case 'terminal':
      return block.lines.join('\n')
    case 'file':
      return `${block.path}\n${block.code}`
    case 'diff':
      return `${block.path}\n${block.diff}`
  }
}

export function ConversationPanel({ view }: { view: StepView }) {
  const messages = view.history.flatMap((step) => (step.message ? [step.message] : []))
  return (
    <div className="stub-panel">
      <ol>
        {messages.map((message, i) => (
          <li key={i}>
            <strong>{message.role === 'user' ? 'You' : 'Agent'}:</strong> {plain(message.text)}
          </li>
        ))}
      </ol>
    </div>
  )
}

export function WorkspacePanel({ view }: { view: StepView }) {
  return (
    <div className="stub-panel">
      <p>
        <strong>{view.current.title}</strong> ({view.current.stage})
      </p>
      {view.current.workspace.map((block, i) => (
        <pre key={i}>
          [{block.kind}] {blockText(block)}
        </pre>
      ))}
    </div>
  )
}

export function ContextMeter({ view, windowSize }: { view: StepView; windowSize: number }) {
  const total = view.history
    .flatMap((step) => step.contextAdded)
    .reduce((sum, item) => sum + item.tokens, 0)
  return (
    <div className="stub-panel">
      <p>
        {total.toLocaleString('en-GB')} of {windowSize.toLocaleString('en-GB')} tokens (stub)
      </p>
    </div>
  )
}

export function ChatbotVsAgent({ trace }: { trace: Trace }) {
  return (
    <div className="stub-panel">
      <h2>Chatbot vs agent</h2>
      <p>{trace.comparison.chatbotAnswer}</p>
      <p>(Stub: Alex's comparison goes here.)</p>
    </div>
  )
}

export function ExplainerSections() {
  return (
    <div className="stub-panel">
      <h2>More about agents</h2>
      <p>(Stub: Five things, Glossary and Try it yourself go here.)</p>
    </div>
  )
}
