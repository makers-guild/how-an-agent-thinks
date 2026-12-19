// [A] Renders the workspace content for one step. One component per block kind.
import type { Step, WorkspaceBlock } from '../../trace/types'
import { RichText } from '../text/RichText'
import { parseDiff } from './diff'
import { HighlightedLine } from './highlight'
import type { Language } from './tokenize'
import './workspace.css'

type Block<K extends WorkspaceBlock['kind']> = Extract<WorkspaceBlock, { kind: K }>

function Caption({ block }: { block: Block<'caption'> }) {
  return (
    <p className="ws-caption">
      <RichText text={block.text} />
    </p>
  )
}

function Reasoning({ block }: { block: Block<'reasoning'> }) {
  return (
    <section className="ws-card ws-reasoning" aria-label="Agent's reasoning">
      <h3 className="ws-label">Reasoning</h3>
      <p>
        <RichText text={block.text} />
      </p>
      {block.bullets && (
        <ul>
          {block.bullets.map((b) => (
            <li key={b}>
              <RichText text={b} />
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

function ToolCall({ block }: { block: Block<'toolCall'> }) {
  return (
    <section className="ws-card ws-toolcall" aria-label={`Tool call: ${block.tool}`}>
      <h3 className="ws-label">
        Tool call <span className="ws-badge">{block.tool}</span>
      </h3>
      <code className="ws-toolcall-input">{block.input}</code>
    </section>
  )
}

function Terminal({ block }: { block: Block<'terminal'> }) {
  return (
    <section className="ws-card ws-result" aria-label="Tool result">
      <h3 className="ws-label">Result</h3>
      <pre className="ws-code ws-terminal" tabIndex={0} aria-label="Terminal output">
        {block.lines.join('\n')}
      </pre>
    </section>
  )
}

function FileView({ block }: { block: Block<'file'> }) {
  const [from, to] = block.highlightLines ?? [0, -1]
  const lines = block.code.split('\n')
  return (
    <section className="ws-card ws-result" aria-label={`File: ${block.path}`}>
      <h3 className="ws-label">
        Result <span className="ws-path">{block.path}</span>
      </h3>
      <pre className="ws-code ws-file" tabIndex={0} aria-label={`Contents of ${block.path}`}>
        <span className="ws-lines">
          {lines.map((line, i) => {
            const n = i + 1
            const hl = n >= from && n <= to
            return (
              <span key={n} className={hl ? 'ws-line ws-line-hl' : 'ws-line'} data-line={n}>
                <span className="ws-lineno" aria-hidden="true">
                  {n}
                </span>
                <HighlightedLine line={line} language={block.language as Language} />
                {'\n'}
              </span>
            )
          })}
        </span>
      </pre>
    </section>
  )
}

export function DiffView({ block }: { block: Block<'diff'> }) {
  return (
    <section className="ws-card ws-toolcall" aria-label={`Changes to ${block.path}`}>
      <h3 className="ws-label">
        Change <span className="ws-path">{block.path}</span>
      </h3>
      <pre className="ws-code ws-diff" tabIndex={0} aria-label={`Diff of ${block.path}`}>
        <span className="ws-lines">
          {parseDiff(block.diff).map((l, i) => (
            <span key={i} className={`ws-line ws-diff-${l.kind}`}>
              <span className="ws-diff-sign" aria-hidden="true">
                {l.kind === 'add' ? '+' : l.kind === 'del' ? '−' : ' '}
              </span>
              {l.kind !== 'ctx' && (
                <span className="visually-hidden">
                  {l.kind === 'add' ? 'Added: ' : 'Removed: '}
                </span>
              )}
              <HighlightedLine line={l.text} language="ts" />
              {'\n'}
            </span>
          ))}
        </span>
      </pre>
    </section>
  )
}

function Narration({ block }: { block: Block<'narration'> }) {
  return (
    <aside className="ws-narration">
      <p>
        <RichText text={block.text} />
      </p>
    </aside>
  )
}

export function WorkspaceBlockView({ block }: { block: WorkspaceBlock }) {
  switch (block.kind) {
    case 'caption':
      return <Caption block={block} />
    case 'reasoning':
      return <Reasoning block={block} />
    case 'toolCall':
      return <ToolCall block={block} />
    case 'terminal':
      return <Terminal block={block} />
    case 'file':
      return <FileView block={block} />
    case 'diff':
      return <DiffView block={block} />
    case 'narration':
      return <Narration block={block} />
  }
}

/** Everything the workspace shows for one step. WorkspacePanel wraps this once StepView exists. */
export function StepWorkspace({ step }: { step: Step }) {
  return (
    <div className="ws">
      <h2 className="ws-title">{step.title}</h2>
      {step.workspace.map((block, i) => (
        <WorkspaceBlockView key={`${step.id}-${i}`} block={block} />
      ))}
    </div>
  )
}
