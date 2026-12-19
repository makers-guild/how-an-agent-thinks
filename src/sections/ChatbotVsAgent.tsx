// [A] "Chatbot vs agent" comparison shown at the end of the story (SPEC A8, CONTRACTS.md §5).
// Matt's shell shows this when playback reaches `atComparison`.
import { RichText } from '../panels/text/RichText'
import { DiffView } from '../panels/workspace/WorkspaceBlocks'
import { HighlightedLine } from '../panels/workspace/highlight'
import type { Trace } from '../trace/types'
import { parseMarkdown } from './markdown'
import './sections.css'

export function ChatbotVsAgent({ trace }: { trace: Trace }) {
  const c = trace.comparison
  const resultStep = trace.steps.find((s) => s.id === c.agentResultStepId)
  const diff = resultStep?.workspace.find((b) => b.kind === 'diff')
  const finalMessage = [...trace.steps].reverse().find((s) => s.message?.role === 'agent')?.message

  return (
    <section className="cva" aria-labelledby="cva-title">
      <h2 id="cva-title">Chatbot vs agent</h2>
      <p className="cva-request">
        Same request to both: <q>{trace.request}</q>
      </p>

      <div className="cva-columns">
        <article className="cva-col cva-chatbot" aria-labelledby="cva-chatbot-title">
          <h3 id="cva-chatbot-title">A plain chatbot</h3>
          <p className="cva-sub">No access to your code, no tools.</p>
          <div className="cva-answer">
            {parseMarkdown(c.chatbotAnswer).map((b, i) =>
              b.kind === 'p' ? (
                <p key={i}>
                  <RichText text={b.text} />
                </p>
              ) : (
                <pre key={i} className="ws-code" tabIndex={0} aria-label="Suggested code">
                  {b.code.split('\n').map((line, j) => (
                    <span key={j} className="ws-line">
                      <HighlightedLine line={line} language="ts" />
                      {'\n'}
                    </span>
                  ))}
                </pre>
              ),
            )}
          </div>
        </article>

        <article className="cva-col cva-agent" aria-labelledby="cva-agent-title">
          <h3 id="cva-agent-title">The agent</h3>
          <p className="cva-sub">Read the code, ran the tests, checked its own fix.</p>
          {finalMessage && (
            <div className="cva-answer">
              <p>
                <RichText text={finalMessage.text} />
              </p>
            </div>
          )}
          {diff?.kind === 'diff' && <DiffView block={diff} />}
        </article>
      </div>

      <table className="cva-table">
        <caption className="visually-hidden">How the two answers compare</caption>
        <thead>
          <tr>
            <td />
            <th scope="col">Chatbot</th>
            <th scope="col">Agent</th>
          </tr>
        </thead>
        <tbody>
          {c.rows.map((r) => (
            <tr key={r.label}>
              <th scope="row">{r.label}</th>
              <td>
                <RichText text={r.chatbot} />
              </td>
              <td>
                <RichText text={r.agent} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <p className="cva-fair">
        <RichText text={c.fairnessNote} />
      </p>
    </section>
  )
}
