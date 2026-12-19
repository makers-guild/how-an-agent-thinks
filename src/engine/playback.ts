// [B] Playback engine: the reducer for PlaybackState and resolveView().
// Pure functions only. React wiring lives in usePlayback.ts.
import type { Branch, Trace } from '../trace/types'
import type { PlaybackAction, PlaybackState, Position, ResolveView } from './types'

/** Base time each step stays on screen while playing, before the speed multiplier. */
export const BASE_STEP_MS = 8000

export const SPEEDS: readonly PlaybackState['speed'][] = [0.5, 1, 1.5, 2]

export function stepDurationMs(speed: PlaybackState['speed']): number {
  return BASE_STEP_MS / speed
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max)
}

function mainPosition(index: number): Position {
  return { mode: 'main', index }
}

export function createInitialState(trace: Trace, mainIndex = 0): PlaybackState {
  return {
    position: mainPosition(clamp(mainIndex, 0, trace.steps.length - 1)),
    playing: false,
    speed: 1,
    atComparison: false,
  }
}

export function findBranch(trace: Trace, branchId: Branch['id']): Branch | undefined {
  return trace.branches.find((branch) => branch.id === branchId)
}

function getBranch(trace: Trace, branchId: Branch['id']): Branch {
  const branch = findBranch(trace, branchId)
  if (!branch) throw new Error(`Unknown branch "${branchId}"`)
  return branch
}

/** Index in trace.steps of the branch's anchor step, or -1 if the anchor is missing. */
export function anchorIndexOf(trace: Trace, branch: Branch): number {
  return trace.steps.findIndex((step) => step.id === branch.anchorStepId)
}

/** Branches whose What-if toggle should be offered right now (only on their anchor step). */
export function availableBranches(state: PlaybackState, trace: Trace): Branch[] {
  const { position } = state
  if (position.mode !== 'main' || state.atComparison) return []
  return trace.branches.filter(
    (branch) => branch.steps.length > 0 && anchorIndexOf(trace, branch) === position.index,
  )
}

/** True on a branch's last step, where the lesson card shows. */
export function isAtLesson(state: PlaybackState, trace: Trace): boolean {
  const { position } = state
  return (
    position.mode === 'branch' &&
    position.index === getBranch(trace, position.branchId).steps.length - 1
  )
}

export function isAtMainEnd(state: PlaybackState, trace: Trace): boolean {
  return state.position.mode === 'main' && state.position.index === trace.steps.length - 1
}

/** Play stops by itself here: the end of the main story, and each branch's lesson card. */
function isStopPoint(state: PlaybackState, trace: Trace): boolean {
  return isAtMainEnd(state, trace) || isAtLesson(state, trace)
}

function moveTo(state: PlaybackState, position: Position, trace: Trace): PlaybackState {
  const moved: PlaybackState = { ...state, position, atComparison: false }
  if (moved.playing && isStopPoint(moved, trace)) moved.playing = false
  return moved
}

export function reducePlayback(
  state: PlaybackState,
  action: PlaybackAction,
  trace: Trace,
): PlaybackState {
  const { position } = state
  const lastMain = trace.steps.length - 1

  switch (action.type) {
    case 'next': {
      if (state.atComparison) return state
      if (position.mode === 'main') {
        if (position.index < lastMain) return moveTo(state, mainPosition(position.index + 1), trace)
        return { ...state, playing: false, atComparison: true }
      }
      const branch = getBranch(trace, position.branchId)
      if (position.index < branch.steps.length - 1) {
        return moveTo(state, { ...position, index: position.index + 1 }, trace)
      }
      // Moving on from the lesson card finishes the side trip.
      return moveTo(state, mainPosition(position.returnTo), trace)
    }

    case 'prev': {
      if (state.atComparison) return { ...state, atComparison: false }
      if (position.mode === 'main') {
        return position.index > 0 ? moveTo(state, mainPosition(position.index - 1), trace) : state
      }
      // Going back past a branch's first step leaves the branch at its anchor.
      return position.index > 0
        ? moveTo(state, { ...position, index: position.index - 1 }, trace)
        : moveTo(state, mainPosition(position.returnTo), trace)
    }

    case 'seek': {
      const index = clamp(Math.round(action.index), 0, lastMain)
      if (Number.isNaN(index)) return state
      return moveTo(state, mainPosition(index), trace)
    }

    case 'play': {
      // Play at the end of the story starts it again from the beginning.
      if (state.atComparison || isAtMainEnd(state, trace)) {
        return { ...state, position: mainPosition(0), atComparison: false, playing: true }
      }
      // Play on a lesson card returns to the story and carries on from the anchor.
      if (position.mode === 'branch' && isAtLesson(state, trace)) {
        return { ...state, position: mainPosition(position.returnTo), playing: true }
      }
      return state.playing ? state : { ...state, playing: true }
    }

    case 'pause':
      return state.playing ? { ...state, playing: false } : state

    case 'togglePlay':
      return reducePlayback(state, { type: state.playing ? 'pause' : 'play' }, trace)

    case 'setSpeed':
      return SPEEDS.includes(action.speed) ? { ...state, speed: action.speed } : state

    case 'enterBranch': {
      if (position.mode !== 'main' || state.atComparison) return state
      const branch = findBranch(trace, action.branchId)
      if (!branch || branch.steps.length === 0) return state
      if (anchorIndexOf(trace, branch) !== position.index) return state
      return {
        ...state,
        position: { mode: 'branch', branchId: branch.id, index: 0, returnTo: position.index },
        playing: false,
      }
    }

    case 'exitBranch':
      if (position.mode !== 'branch') return state
      return { ...state, position: mainPosition(position.returnTo), playing: false }
  }
}

export function createPlaybackReducer(trace: Trace) {
  return (state: PlaybackState, action: PlaybackAction) => reducePlayback(state, action, trace)
}

export const resolveView: ResolveView = (state, trace) => {
  const { position } = state

  if (position.mode === 'main') {
    const index = clamp(position.index, 0, trace.steps.length - 1)
    return {
      current: trace.steps[index],
      history: trace.steps.slice(0, index + 1),
      stepNumber: index + 1,
      stepCount: trace.steps.length,
      inBranch: false,
    }
  }

  const branch = getBranch(trace, position.branchId)
  const index = clamp(position.index, 0, branch.steps.length - 1)
  // "anchor": the branch replaces the anchor step itself. "afterAnchor": it follows it.
  const mainStepsKept = branch.replacesFrom === 'anchor' ? position.returnTo : position.returnTo + 1
  return {
    current: branch.steps[index],
    history: [...trace.steps.slice(0, mainStepsKept), ...branch.steps.slice(0, index + 1)],
    stepNumber: index + 1,
    stepCount: branch.steps.length,
    inBranch: true,
  }
}
