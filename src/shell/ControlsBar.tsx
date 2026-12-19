// [B] Previous, Play/Pause, Next, speed and the main-story scrubber.
import { useId, type CSSProperties, type Dispatch } from 'react'
import { SPEEDS } from '../engine/playback'
import type { PlaybackAction, PlaybackState, StepView } from '../engine/types'
import type { Trace } from '../trace/types'
import { positionLabel } from './labels'
import { STAGE_COLOR } from './stages'

interface ControlsBarProps {
  trace: Trace
  state: PlaybackState
  view: StepView
  dispatch: Dispatch<PlaybackAction>
}

export function ControlsBar({ trace, state, view, dispatch }: ControlsBarProps) {
  const id = useId()
  const { position, playing, speed, atComparison } = state
  const mainIndex = position.mode === 'main' ? position.index : position.returnTo
  const atStart = position.mode === 'main' && position.index === 0 && !atComparison
  const lastIndex = trace.steps.length - 1

  // aria-disabled rather than disabled, so a button that runs out of steps keeps focus.
  const guard = (blocked: boolean, action: PlaybackAction) => () => {
    if (!blocked) dispatch(action)
  }

  return (
    <div className="controls" role="group" aria-label="Playback controls">
      <div className="controls__buttons">
        <button
          type="button"
          className="button"
          aria-disabled={atStart}
          aria-keyshortcuts="ArrowLeft"
          onClick={guard(atStart, { type: 'prev' })}
        >
          <span aria-hidden="true">←</span> Previous
        </button>
        <button
          type="button"
          className="button button--primary controls__play"
          aria-keyshortcuts="Space"
          onClick={() => dispatch({ type: 'togglePlay' })}
        >
          {playing ? (
            <>
              <span aria-hidden="true">❚❚</span> Pause
            </>
          ) : (
            <>
              <span aria-hidden="true">▶</span> Play
            </>
          )}
        </button>
        <button
          type="button"
          className="button"
          aria-disabled={atComparison}
          aria-keyshortcuts="ArrowRight"
          onClick={guard(atComparison, { type: 'next' })}
        >
          Next <span aria-hidden="true">→</span>
        </button>
        <p className="controls__position">{positionLabel(view, atComparison)}</p>
      </div>

      <div className="controls__speed" role="group" aria-labelledby={`${id}-speed`}>
        <span id={`${id}-speed`} className="controls__label">
          Speed
        </span>
        {SPEEDS.map((s) => (
          <button
            key={s}
            type="button"
            className="button button--small"
            aria-pressed={s === speed}
            onClick={() => dispatch({ type: 'setSpeed', speed: s })}
          >
            {s}×
          </button>
        ))}
      </div>

      <div className="controls__scrubber">
        <label htmlFor={`${id}-scrubber`} className="visually-hidden">
          Position in the story
        </label>
        <input
          id={`${id}-scrubber`}
          type="range"
          min={0}
          max={lastIndex}
          step={1}
          value={mainIndex}
          aria-valuetext={`Step ${mainIndex + 1} of ${trace.steps.length}: ${trace.steps[mainIndex].title}`}
          onChange={(e) => dispatch({ type: 'seek', index: Number(e.target.value) })}
        />
        <div className="controls__ticks" aria-hidden="true">
          {trace.steps.map((step, i) => (
            <span
              key={step.id}
              className={`controls__tick${i === mainIndex ? ' is-current' : ''}`}
              style={{ '--stage-color': STAGE_COLOR[step.stage] } as CSSProperties}
            />
          ))}
        </div>
      </div>
    </div>
  )
}
