// [A] Dev-only page for building panels without the engine (CONTRACTS.md §1, A11).
// Opened at /how-an-agent-thinks/playground.html by `npm run dev`. Not in the production build.
import { useEffect, useMemo, useState } from 'react'
import { StepWorkspace } from '../panels/workspace/WorkspaceBlocks'
import { trace } from '../trace/trace'
import type { Step, Trace } from '../trace/types'
import { fixture } from './fixture'

type Track = 'main' | 'w1' | 'w2'

function stepsFor(t: Trace, track: Track): Step[] {
  if (track === 'main') return t.steps
  return t.branches.find((b) => b.id === track)?.steps ?? []
}

export function PanelsPlayground() {
  const [source, setSource] = useState<'trace' | 'fixture'>('trace')
  const [track, setTrack] = useState<Track>('main')
  const [index, setIndex] = useState(0)
  const [width, setWidth] = useState<'360' | '768' | '1280'>('1280')
  const [dark, setDark] = useState(false)

  const t = source === 'trace' ? trace : fixture
  const steps = useMemo(() => stepsFor(t, track), [t, track])
  const step = steps[Math.min(index, steps.length - 1)]

  useEffect(() => {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light'
  }, [dark])

  const go = (delta: number) => setIndex((i) => Math.max(0, Math.min(steps.length - 1, i + delta)))

  return (
    <div className="pg">
      <header className="pg-bar">
        <strong>Panels playground</strong>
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

      <p className="pg-meta">
        <code>{step.id}</code> · stage: <strong>{step.stage}</strong> · screen reader:{' '}
        <em>{step.srSummary}</em>
      </p>

      <div className="pg-frame" style={{ width: `${width}px` }}>
        <div className="pg-panel" aria-label="Agent's workspace">
          <StepWorkspace step={step} />
        </div>
        {/* Conversation panel and context meter are added here in A5 and A6. */}
      </div>
    </div>
  )
}
