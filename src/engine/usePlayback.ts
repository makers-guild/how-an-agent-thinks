// [B] React hook wrapping the playback reducer, with the auto-advance timer for Play.
import { useEffect, useMemo, useReducer } from 'react'
import type { Trace } from '../trace/types'
import { createInitialState, createPlaybackReducer, resolveView, stepDurationMs } from './playback'

export function usePlayback(trace: Trace, initialIndex = 0) {
  const reducer = useMemo(() => createPlaybackReducer(trace), [trace])
  const [state, dispatch] = useReducer(reducer, undefined, () =>
    createInitialState(trace, initialIndex),
  )
  const view = useMemo(() => resolveView(state, trace), [state, trace])

  // While playing, advance one step per interval. The reducer stops play at the end of the
  // main story and at each lesson card. Any step change restarts the interval.
  const { playing, speed, position, atComparison } = state
  useEffect(() => {
    if (!playing) return
    const timer = window.setTimeout(() => dispatch({ type: 'next' }), stepDurationMs(speed))
    return () => window.clearTimeout(timer)
  }, [playing, speed, position, atComparison])

  return { state, view, dispatch }
}
