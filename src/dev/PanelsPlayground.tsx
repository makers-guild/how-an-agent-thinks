// [A] Dev-only page for building panels without the engine (CONTRACTS.md §1, A11).
// Opened at /how-an-agent-thinks/playground.html by `npm run dev`. Not in the production build.
import { useEffect, useMemo, useState } from 'react'
import { Conversation } from '../panels/conversation/Conversation'
import { ContextMeterView } from '../panels/meter/ContextMeter'
import { StepWorkspace } from '../panels/workspace/WorkspaceBlocks'
import { ChatbotVsAgent, ExplainerSections } from '../sections'
import { trace } from '../trace/trace'
import type { Step, Trace } from '../trace/types'
import { fixture } from './fixture'

type Track = 'main' | 'w1' | 'w2'

function stepsFor(t: Trace, track: Track): Step[] {
  if (track === 'main') return t.steps
  return t.branches.find((b) => b.id === track)?.steps ?? []
}

/** Stand-in for the engine: what the reader has seen up to this step. */
function historyFor(t: Trace, track: Track, index: number): Step[] {
  if (track === 'main') return t.steps.slice(0, index + 1)
  const b = t.branches.find((x) => x.id === track)
  if (!b) return []
  const anchor = t.steps.findIndex((s) => s.id === b.anchorStepId)
  const cut = b.replacesFrom === 'anchor' ? anchor : anchor + 1
  return [...t.steps.slice(0, cut), ...b.steps.slice(0, index + 1)]
}

export function PanelsPlayground() {
  const [source, setSource] = useState<'trace' | 'fixture'>('trace')
  const [track, setTrack] = useState<Track>('main')
  const [index, setIndex] = useState(0)
  const [width, setWidth] = useState<'360' | '768' | '1280'>('1280')
  const [dark, setDark] = useState(false)
  const [view, setView] = useState<'panels' | 'comparison' | 'sections'>('panels')

  const t = source === 'trace' ? trace : fixture
  const steps = useMemo(() => stepsFor(t, track), [t, track])
  const at = Math.min(index, steps.length - 1)
  const step = steps[at]
  const history = historyFor(t, track, at)

  useEffect(() => {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light'
  }, [dark])

  const go = (delta: number) => setIndex((i) => Math.max(0, Math.min(steps.length - 1, i + delta)))

  return (
    <div className="pg">
      <header className="pg-bar">
        <strong>Panels playground</strong>
        <label>
          View{' '}
          <select value={view} onChange={(e) => setView(e.target.value as typeof view)}>
            <option value="panels">Panels</option>
            <option value="comparison">Chatbot vs agent</option>
            <option value="sections">Sections below</option>
          </select>
        </label>
        <label>
          Data{' '}
          <select
            value={source}
            onChange={(e) => {
              setSource(e.target.value as 'trace' | 'fixture')
              setTrack('main')
              setIndex(0)
            }}
          >
            <option value="trace">Real trace</option>
            <option value="fixture">Fixture</option>
          </select>
        </label>
        <label>
          Track{' '}
          <select
            value={track}
            onChange={(e) => {
              setTrack(e.target.value as Track)
              setIndex(0)
            }}
          >
            <option value="main">Main story</option>
            {t.branches.map((b) => (
              <option key={b.id} value={b.id}>
                {b.id.toUpperCase()}: {b.question}
              </option>
            ))}
          </select>
        </label>
        <button onClick={() => go(-1)} disabled={index === 0}>
          ← Prev
        </button>
        <label>
          Step{' '}
          <select value={index} onChange={(e) => setIndex(Number(e.target.value))}>
            {steps.map((s, i) => (
              <option key={s.id} value={i}>
                {i + 1}. {s.title}
              </option>
            ))}
          </select>
        </label>
        <button onClick={() => go(1)} disabled={index === steps.length - 1}>
          Next →
        </button>
        <label>
          Width{' '}
          <select value={width} onChange={(e) => setWidth(e.target.value as typeof width)}>
            <option value="360">360 px (phone)</option>
            <option value="768">768 px (tablet)</option>
            <option value="1280">1280 px (desktop)</option>
          </select>
        </label>
        <label>
          <input type="checkbox" checked={dark} onChange={(e) => setDark(e.target.checked)} /> Dark
        </label>
      </header>

      {view === 'sections' ? (
        <div className="pg-section" style={{ width: `${width}px` }}>
          <ExplainerSections />
        </div>
      ) : view === 'comparison' ? (
        <div className="pg-section" style={{ width: `${width}px` }}>
          <ChatbotVsAgent trace={t} />
        </div>
      ) : (
        <>
          <p className="pg-meta">
            <code>{step.id}</code> · stage: <strong>{step.stage}</strong> · screen reader:{' '}
            <em>{step.srSummary}</em>
          </p>

          <div
            className={width === '360' ? 'pg-frame pg-stacked' : 'pg-frame'}
            style={{ width: `${width}px` }}
          >
            <div className="pg-panel pg-conv">
              <Conversation history={history} />
            </div>
            <div className="pg-panel" aria-label="Agent's workspace">
              <StepWorkspace step={step} />
            </div>
            <div className="pg-panel pg-meter">
              <ContextMeterView history={history} windowSize={t.contextWindowTokens} />
            </div>
          </div>
        </>
      )}
    </div>
  )
}
