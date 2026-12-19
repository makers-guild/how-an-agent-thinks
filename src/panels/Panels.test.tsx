// The contract wrappers, driven by Track B's real engine so both halves agree.
import { render, screen } from '@testing-library/react'
import { createInitialState, reducePlayback, resolveView } from '../engine/playback'
import type { PlaybackAction, PlaybackState } from '../engine/types'
import { trace } from '../trace/trace'
import { ContextMeter, ConversationPanel, WorkspacePanel } from '.'

function stateAfter(...actions: PlaybackAction[]): PlaybackState {
  return actions.reduce((s, a) => reducePlayback(s, a, trace), createInitialState(trace))
}
const next = { type: 'next' } as const

describe('panel wrappers with the real engine', () => {
  it('WorkspacePanel shows the current step', () => {
    const view = resolveView(stateAfter(next, next, next, next), trace)
    render(<WorkspacePanel view={view} />)
    expect(screen.getByRole('heading', { level: 3 })).toHaveTextContent(view.current.title)
  })

  it('ConversationPanel shows messages from the history', () => {
    const view = resolveView(stateAfter({ type: 'seek', index: 18 }), trace)
    render(<ConversationPanel view={view} />)
    expect(screen.getAllByRole('listitem')).toHaveLength(2)
  })

  it('ContextMeter totals the history, including inside a branch', () => {
    const view = resolveView(
      stateAfter({ type: 'seek', index: 1 }, { type: 'enterBranch', branchId: 'w1' }),
      trace,
    )
    expect(view.inBranch).toBe(true)
    render(<ContextMeter view={view} windowSize={trace.contextWindowTokens} />)
    // Step 1 (12,030) + W1's first step (nothing added, no CLAUDE.md).
    expect(screen.getByRole('meter')).toHaveAttribute('aria-valuenow', '12030')
  })

  it('panels add no headings of their own above level 3 (the shell owns them)', () => {
    const view = resolveView(createInitialState(trace), trace)
    render(
      <>
        <ConversationPanel view={view} />
        <WorkspacePanel view={view} />
        <ContextMeter view={view} windowSize={trace.contextWindowTokens} />
      </>,
    )
    expect(screen.queryAllByRole('heading', { level: 2 })).toHaveLength(0)
  })
})
