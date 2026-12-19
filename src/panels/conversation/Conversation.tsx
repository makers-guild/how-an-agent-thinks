// [A] Conversation panel: what the user sees in their chat with the agent.
// Built around `history` (every step seen so far, in reading order); ConversationPanel({ view })
// becomes a one-line wrapper once src/engine/types.ts exists.
import { useEffect, useRef } from 'react'
import type { Step } from '../../trace/types'
import { RichText } from '../text/RichText'
import { messagesFrom } from './messages'
import './conversation.css'

function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  )
}

export function Conversation({ history }: { history: Step[] }) {
  const messages = messagesFrom(history)
  const current = history.at(-1)
  const lastMessage = messages.at(-1)
  // While the agent works between messages, the user only sees that it's busy.
  const working = current !== undefined && current.stage !== 'done' && lastMessage?.role === 'user'

  const scroller = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = scroller.current
    if (!el) return
    el.scrollTo?.({ top: el.scrollHeight, behavior: prefersReducedMotion() ? 'auto' : 'smooth' })
  }, [messages.length])

  return (
    <div className="conv" ref={scroller}>
      <h2 className="conv-title">Conversation</h2>
      {messages.length === 0 ? (
        <p className="conv-empty">Your conversation with the agent appears here.</p>
      ) : (
        <ol className="conv-list" aria-label="Messages">
          {messages.map((m) => (
            <li key={m.stepId} className={`conv-msg conv-${m.role}`}>
              <span className="conv-who">{m.role === 'user' ? 'You' : 'Agent'}</span>
              <p>
                <RichText text={m.text} />
              </p>
            </li>
          ))}
        </ol>
      )}
      {working && (
        <p className="conv-working">
          <span className="conv-dot" aria-hidden="true" /> The agent is working. You see its steps
          in the workspace.
        </p>
      )}
    </div>
  )
}
