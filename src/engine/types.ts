// [B] Playback types. Frozen contract: see docs/CONTRACTS.md §3.
// Changes need a PR reviewed by the other track and a line in docs/DECISIONS.md.
import type { Step, Trace } from '../trace/types'

export type Position =
  | { mode: 'main'; index: number } // 0-based into trace.steps
  | {
      mode: 'branch'
      branchId: 'w1' | 'w2'
      index: number // 0-based into branch.steps
      returnTo: number // main index to restore on exit
    }

export interface PlaybackState {
  position: Position
  playing: boolean
  speed: 0.5 | 1 | 1.5 | 2 // multiplier on the base step duration (8 s)
  atComparison: boolean // true once the user moves past the last main step
}

export type PlaybackAction =
  | { type: 'next' }
  | { type: 'prev' }
  | { type: 'seek'; index: number } // main story only; leaves any branch
  | { type: 'play' }
  | { type: 'pause' }
  | { type: 'togglePlay' }
  | { type: 'setSpeed'; speed: PlaybackState['speed'] }
  | { type: 'enterBranch'; branchId: 'w1' | 'w2' }
  | { type: 'exitBranch' }

/** Everything the panels need, derived from state + trace. Built by [B], consumed by [A]. */
export interface StepView {
  current: Step
  /**
   * Every step up to and including current, in the order the reader experienced it
   * (main steps before a branch, then branch steps).
   */
  history: Step[]
  stepNumber: number // 1-based, for display
  stepCount: number // length of the current track (19, or branch length)
  inBranch: boolean
}

/**
 * Signature of resolveView(), which [B] implements in src/engine/playback.ts. Pure.
 * Declared here as a type rather than `export declare function` so that nothing can
 * import a function that has no runtime implementation.
 */
export type ResolveView = (state: PlaybackState, trace: Trace) => StepView
