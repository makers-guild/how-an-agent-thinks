// [B] Playback engine tests.
import { act, renderHook } from '@testing-library/react'
import { fixture } from '../dev/fixture'
import type { Branch, LoopStage, Step, Trace } from '../trace/types'
import {
  BASE_STEP_MS,
  availableBranches,
  createInitialState,
  isAtLesson,
  reducePlayback,
  resolveView,
} from './playback'
import type { PlaybackAction, PlaybackState } from './types'
import { usePlayback } from './usePlayback'

function step(id: string, stage: LoopStage = 'act'): Step {
  return { id, title: id, stage, workspace: [], contextAdded: [], srSummary: `Summary ${id}` }
}

function branch(
  id: Branch['id'],
  anchorStepId: string,
  replacesFrom: Branch['replacesFrom'],
  count: number,
): Branch {
  return {
    id,
    question: `Question ${id}`,
    anchorStepId,
    replacesFrom,
    steps: Array.from({ length: count }, (_, i) => step(`${id}-0${i + 1}`)),
    lesson: `Lesson ${id}`,
  }
}

/** Five main steps; w1 replaces from s02 (3 steps), w2 follows s04 (2 steps). */
const trace: Trace = {
  ...fixture,
  steps: ['s01', 's02', 's03', 's04', 's05'].map((id) => step(id)),
  branches: [branch('w1', 's02', 'anchor', 3), branch('w2', 's04', 'afterAnchor', 2)],
}

function run(actions: PlaybackAction[], from: PlaybackState = createInitialState(trace)) {
  return actions.reduce((state, action) => reducePlayback(state, action, trace), from)
}

const at = (index: number, extra: Partial<PlaybackState> = {}): PlaybackState => ({
  ...createInitialState(trace, index),
  ...extra,
})

const ids = (steps: Step[]) => steps.map((s) => s.id)

describe('createInitialState', () => {
  it('starts paused at step 1, normal speed', () => {
    expect(createInitialState(trace)).toEqual({
      position: { mode: 'main', index: 0 },
      playing: false,
      speed: 1,
      atComparison: false,
    })
  })

  it('clamps an out-of-range start index', () => {
    expect(createInitialState(trace, 99).position).toEqual({ mode: 'main', index: 4 })
    expect(createInitialState(trace, -3).position).toEqual({ mode: 'main', index: 0 })
  })
})

describe('next and prev on the main story', () => {
  it('next moves forward one step', () => {
    expect(run([{ type: 'next' }]).position).toEqual({ mode: 'main', index: 1 })
  })

  it('next past the last step sets atComparison and keeps the position', () => {
    const state = run([{ type: 'next' }], at(4))
    expect(state.atComparison).toBe(true)
    expect(state.position).toEqual({ mode: 'main', index: 4 })
  })

  it('next at the comparison does nothing', () => {
    const state = at(4, { atComparison: true })
    expect(run([{ type: 'next' }], state)).toBe(state)
  })

  it('prev moves back one step', () => {
    expect(run([{ type: 'prev' }], at(3)).position).toEqual({ mode: 'main', index: 2 })
  })

  it('prev at step 1 does nothing', () => {
    const state = at(0)
    expect(run([{ type: 'prev' }], state)).toBe(state)
  })

  it('prev from the comparison returns to the last step', () => {
    const state = run([{ type: 'prev' }], at(4, { atComparison: true }))
    expect(state.atComparison).toBe(false)
    expect(state.position).toEqual({ mode: 'main', index: 4 })
  })
})

describe('seek', () => {
  it('jumps to a main step', () => {
    expect(run([{ type: 'seek', index: 3 }]).position).toEqual({ mode: 'main', index: 3 })
  })

  it('clamps out-of-range and rounds fractional indexes', () => {
    expect(run([{ type: 'seek', index: 42 }]).position).toEqual({ mode: 'main', index: 4 })
    expect(run([{ type: 'seek', index: -1 }]).position).toEqual({ mode: 'main', index: 0 })
    expect(run([{ type: 'seek', index: 1.6 }]).position).toEqual({ mode: 'main', index: 2 })
  })

  it('ignores NaN', () => {
    const state = at(2)
    expect(run([{ type: 'seek', index: Number.NaN }], state)).toBe(state)
  })

  it('leaves a branch', () => {
    const state = run(
      [
        { type: 'enterBranch', branchId: 'w1' },
        { type: 'seek', index: 3 },
      ],
      at(1),
    )
    expect(state.position).toEqual({ mode: 'main', index: 3 })
  })

  it('clears atComparison', () => {
    expect(run([{ type: 'seek', index: 0 }], at(4, { atComparison: true })).atComparison).toBe(
      false,
    )
  })
})

describe('play, pause and speed', () => {
  it('play, pause and togglePlay set playing', () => {
    expect(run([{ type: 'play' }]).playing).toBe(true)
    expect(run([{ type: 'play' }, { type: 'pause' }]).playing).toBe(false)
    expect(run([{ type: 'togglePlay' }]).playing).toBe(true)
    expect(run([{ type: 'togglePlay' }, { type: 'togglePlay' }]).playing).toBe(false)
  })

  it('play at the end of the main story restarts from step 1', () => {
    expect(run([{ type: 'play' }], at(4))).toMatchObject({
      position: { mode: 'main', index: 0 },
      playing: true,
    })
    expect(run([{ type: 'play' }], at(4, { atComparison: true }))).toMatchObject({
      position: { mode: 'main', index: 0 },
      playing: true,
      atComparison: false,
    })
  })

  it('reaching the last main step stops play', () => {
    expect(run([{ type: 'next' }], at(3, { playing: true })).playing).toBe(false)
  })

  it('reaching a lesson card stops play', () => {
    const state = run(
      [
        { type: 'enterBranch', branchId: 'w1' },
        { type: 'play' },
        { type: 'next' },
        { type: 'next' },
      ],
      at(1),
    )
    expect(isAtLesson(state, trace)).toBe(true)
    expect(state.playing).toBe(false)
  })

  it('play on a lesson card returns to the anchor and keeps playing', () => {
    const lesson = run([{ type: 'enterBranch', branchId: 'w2' }, { type: 'next' }], at(3))
    expect(run([{ type: 'play' }], lesson)).toMatchObject({
      position: { mode: 'main', index: 3 },
      playing: true,
    })
  })

  it('setSpeed accepts the four speeds and ignores anything else', () => {
    for (const speed of [0.5, 1, 1.5, 2] as const) {
      expect(run([{ type: 'setSpeed', speed }]).speed).toBe(speed)
    }
    const bad = { type: 'setSpeed', speed: 3 } as unknown as PlaybackAction
    expect(run([bad]).speed).toBe(1)
  })
})

describe('branches', () => {
  it('a branch is only offered on its anchor step', () => {
    expect(availableBranches(at(0), trace)).toEqual([])
    expect(availableBranches(at(1), trace).map((b) => b.id)).toEqual(['w1'])
    expect(availableBranches(at(3), trace).map((b) => b.id)).toEqual(['w2'])
    expect(availableBranches(at(3, { atComparison: true }), trace)).toEqual([])
  })

  it('no branch is offered while already in a branch', () => {
    expect(availableBranches(run([{ type: 'enterBranch', branchId: 'w1' }], at(1)), trace)).toEqual(
      [],
    )
  })

  it('entering stores returnTo and pauses', () => {
    const state = run([{ type: 'enterBranch', branchId: 'w1' }], at(1, { playing: true }))
    expect(state.position).toEqual({ mode: 'branch', branchId: 'w1', index: 0, returnTo: 1 })
    expect(state.playing).toBe(false)
  })

  it('entering away from the anchor does nothing', () => {
    const state = at(2)
    expect(run([{ type: 'enterBranch', branchId: 'w1' }], state)).toBe(state)
  })

  it('entering an unknown branch does nothing', () => {
    const trimmed: Trace = { ...trace, branches: [trace.branches[0]] }
    const state = createInitialState(trimmed, 3)
    expect(reducePlayback(state, { type: 'enterBranch', branchId: 'w2' }, trimmed)).toBe(state)
  })

  it('enter, step, go back past its start, and the position is unchanged', () => {
    const before = at(1)
    const state = run(
      [
        { type: 'enterBranch', branchId: 'w1' },
        { type: 'next' },
        { type: 'prev' },
        { type: 'prev' },
      ],
      before,
    )
    expect(state).toEqual(before)
  })

  it('enter, step, exit, and the position is unchanged', () => {
    const before = at(3)
    const state = run(
      [{ type: 'enterBranch', branchId: 'w2' }, { type: 'next' }, { type: 'exitBranch' }],
      before,
    )
    expect(state).toEqual(before)
  })

  it('moving on from the lesson card finishes the branch at its anchor', () => {
    const state = run(
      [
        { type: 'enterBranch', branchId: 'w1' },
        { type: 'next' },
        { type: 'next' },
        { type: 'next' },
      ],
      at(1),
    )
    expect(state.position).toEqual({ mode: 'main', index: 1 })
  })

  it('exitBranch outside a branch does nothing', () => {
    const state = at(2)
    expect(run([{ type: 'exitBranch' }], state)).toBe(state)
  })

  it('exitBranch pauses play', () => {
    const state = run(
      [{ type: 'enterBranch', branchId: 'w1' }, { type: 'play' }, { type: 'exitBranch' }],
      at(1),
    )
    expect(state.playing).toBe(false)
  })
})

describe('resolveView', () => {
  it('main story: history is every step so far', () => {
    const view = resolveView(at(2), trace)
    expect(view.current.id).toBe('s03')
    expect(ids(view.history)).toEqual(['s01', 's02', 's03'])
    expect(view).toMatchObject({ stepNumber: 3, stepCount: 5, inBranch: false })
  })

  it('replacesFrom "anchor": history excludes the anchor step', () => {
    const state = run([{ type: 'enterBranch', branchId: 'w1' }, { type: 'next' }], at(1))
    const view = resolveView(state, trace)
    expect(view.current.id).toBe('w1-02')
    expect(ids(view.history)).toEqual(['s01', 'w1-01', 'w1-02'])
    expect(view).toMatchObject({ stepNumber: 2, stepCount: 3, inBranch: true })
  })

  it('replacesFrom "afterAnchor": history includes the anchor step', () => {
    const state = run([{ type: 'enterBranch', branchId: 'w2' }], at(3))
    const view = resolveView(state, trace)
    expect(ids(view.history)).toEqual(['s01', 's02', 's03', 's04', 'w2-01'])
    expect(view).toMatchObject({ stepNumber: 1, stepCount: 2, inBranch: true })
  })

  it('at the comparison the view stays on the last step', () => {
    const view = resolveView(at(4, { atComparison: true }), trace)
    expect(view.current.id).toBe('s05')
    expect(view.stepNumber).toBe(5)
  })

  it('works on the shared fixture', () => {
    const actions: PlaybackAction[] = [{ type: 'enterBranch', branchId: 'w1' }, { type: 'next' }]
    const state = actions.reduce(
      (s, a) => reducePlayback(s, a, fixture),
      createInitialState(fixture, 1),
    )
    expect(ids(resolveView(state, fixture).history)).toEqual(['s01', 'w1-01', 'w1-02'])
  })
})

describe('usePlayback auto-advance', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  /** One act() per step, so React re-runs the timer effect between steps. */
  function advanceSteps(count: number) {
    for (let i = 0; i < count; i++) act(() => vi.advanceTimersByTime(BASE_STEP_MS))
  }

  it('advances every 8 s at 1× and every 4 s at 2×', () => {
    const { result } = renderHook(() => usePlayback(trace))
    act(() => result.current.dispatch({ type: 'play' }))
    act(() => vi.advanceTimersByTime(BASE_STEP_MS - 1))
    expect(result.current.view.stepNumber).toBe(1)
    act(() => vi.advanceTimersByTime(1))
    expect(result.current.view.stepNumber).toBe(2)

    act(() => result.current.dispatch({ type: 'setSpeed', speed: 2 }))
    act(() => vi.advanceTimersByTime(BASE_STEP_MS / 2))
    expect(result.current.view.stepNumber).toBe(3)
  })

  it('pauses at the end of the main story without opening the comparison', () => {
    const { result } = renderHook(() => usePlayback(trace, 2))
    act(() => result.current.dispatch({ type: 'play' }))
    advanceSteps(10)
    expect(result.current.state).toMatchObject({
      position: { mode: 'main', index: 4 },
      playing: false,
      atComparison: false,
    })
  })

  it('pauses at a lesson card', () => {
    const { result } = renderHook(() => usePlayback(trace, 1))
    act(() => result.current.dispatch({ type: 'enterBranch', branchId: 'w1' }))
    act(() => result.current.dispatch({ type: 'play' }))
    advanceSteps(10)
    expect(result.current.state.position).toMatchObject({ mode: 'branch', index: 2 })
    expect(result.current.state.playing).toBe(false)
  })

  it('does not advance while paused', () => {
    const { result } = renderHook(() => usePlayback(trace))
    advanceSteps(3)
    expect(result.current.view.stepNumber).toBe(1)
  })
})
