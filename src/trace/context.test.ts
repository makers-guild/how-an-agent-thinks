import { fixture } from '../dev/fixture'
import { CONTEXT_CATEGORIES, computeContext } from './context'
import type { Step, Trace } from './types'

const WINDOW = 200_000

/** Every history a reader can see: each main-story prefix, plus each branch prefix. */
function allHistories(trace: Trace): Step[][] {
  const histories: Step[][] = trace.steps.map((_, i) => trace.steps.slice(0, i + 1))
  for (const branch of trace.branches) {
    const anchor = trace.steps.findIndex((s) => s.id === branch.anchorStepId)
    const before = trace.steps.slice(0, branch.replacesFrom === 'anchor' ? anchor : anchor + 1)
    branch.steps.forEach((_, i) => histories.push([...before, ...branch.steps.slice(0, i + 1)]))
  }
  return histories
}

describe('computeContext', () => {
  it('is empty for an empty history', () => {
    const snap = computeContext([], WINDOW)
    expect(snap.total).toBe(0)
    expect(snap.items).toEqual([])
    expect(snap.addedThisStep).toEqual([])
    expect(snap.windowSize).toBe(WINDOW)
  })

  it('totals the first step of the fixture', () => {
    const snap = computeContext(fixture.steps.slice(0, 1), WINDOW)
    expect(snap.total).toBe(12_030)
    expect(snap.byCategory.system).toBe(12_000)
    expect(snap.byCategory.user).toBe(30)
  })

  it('reports every category, using zero when unused', () => {
    const snap = computeContext(fixture.steps.slice(0, 1), WINDOW)
    expect(Object.keys(snap.byCategory).sort()).toEqual([...CONTEXT_CATEGORIES].sort())
    expect(snap.byCategory.agent).toBe(0)
  })

  it('lists items in the order they were added', () => {
    const snap = computeContext(fixture.steps, WINDOW)
    expect(snap.items.map((i) => i.label)).toEqual([
      'System instructions and tool definitions',
      'User message',
      'CLAUDE.md',
      'Run tests',
      'Test output',
    ])
  })

  it('reports only the last step as added this step', () => {
    const snap = computeContext(fixture.steps.slice(0, 2), WINDOW)
    expect(snap.addedThisStep).toEqual(fixture.steps[1].contextAdded)
  })

  it('does not change its input', () => {
    const history = structuredClone(fixture.steps)
    computeContext(history, WINDOW)
    expect(history).toEqual(fixture.steps)
  })

  describe('invariants on every history in the fixture', () => {
    it('breakdown by category always adds up to the total', () => {
      for (const history of allHistories(fixture)) {
        const snap = computeContext(history, WINDOW)
        const sum = Object.values(snap.byCategory).reduce((a, b) => a + b, 0)
        expect(sum).toBe(snap.total)
      }
    })

    it('never goes down along the main story', () => {
      let previous = 0
      fixture.steps.forEach((_, i) => {
        const { total } = computeContext(fixture.steps.slice(0, i + 1), WINDOW)
        expect(total).toBeGreaterThanOrEqual(previous)
        previous = total
      })
    })

    it('leaves out CLAUDE.md in the "no project instructions" branch', () => {
      const branch = fixture.branches.find((b) => b.id === 'w1')!
      const anchor = fixture.steps.findIndex((s) => s.id === branch.anchorStepId)
      const history = [...fixture.steps.slice(0, anchor), ...branch.steps]
      expect(computeContext(history, WINDOW).byCategory.instructions).toBe(0)
    })
  })
})
