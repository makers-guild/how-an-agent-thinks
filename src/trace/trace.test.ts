import { computeContext } from './context'
import { trace } from './trace'
import type { Step } from './types'

const allSteps: Step[] = [...trace.steps, ...trace.branches.flatMap((b) => b.steps)]
const mainIndex = (id: string) => trace.steps.findIndex((s) => s.id === id)

/** History a reader has seen at the end of a branch. */
function branchHistory(branchId: 'w1' | 'w2'): Step[] {
  const branch = trace.branches.find((b) => b.id === branchId)!
  const anchor = mainIndex(branch.anchorStepId)
  const cut = branch.replacesFrom === 'anchor' ? anchor : anchor + 1
  return [...trace.steps.slice(0, cut), ...branch.steps]
}

describe('trace structure', () => {
  it('has the 19-step main story and both branches', () => {
    expect(trace.steps).toHaveLength(19)
    expect(trace.branches.map((b) => b.id)).toEqual(['w1', 'w2'])
  })

  it('uses unique step ids', () => {
    const ids = allSteps.map((s) => s.id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('numbers main steps s01 to s19 in order', () => {
    trace.steps.forEach((s, i) => expect(s.id).toBe(`s${String(i + 1).padStart(2, '0')}`))
  })

  it('anchors every branch on a main step', () => {
    for (const b of trace.branches) expect(mainIndex(b.anchorStepId)).toBeGreaterThanOrEqual(0)
  })

  it('anchors W1 at step 2 and W2 at step 9, as in the draft', () => {
    expect(trace.branches[0].anchorStepId).toBe('s02')
    expect(trace.branches[1].anchorStepId).toBe('s09')
  })

  it('reuses a main step that has a diff for the comparison', () => {
    const step = trace.steps.find((s) => s.id === trace.comparison.agentResultStepId)
    expect(step?.workspace.some((b) => b.kind === 'diff')).toBe(true)
  })

  it('starts with the request and ends the main story on "done"', () => {
    expect(trace.steps[0].message).toEqual({ role: 'user', text: trace.request })
    expect(trace.steps[0].stage).toBe('task')
    expect(trace.steps.at(-1)!.stage).toBe('done')
  })
})

describe('every step', () => {
  it.each(allSteps.map((s) => [s.id, s] as const))(
    '%s has a title, workspace and summary',
    (_, s) => {
      expect(s.title.trim()).not.toBe('')
      expect(s.workspace.length).toBeGreaterThan(0)
      expect(s.srSummary.trim()).not.toBe('')
    },
  )

  it('keeps step numbers out of screen-reader summaries (the engine adds them)', () => {
    for (const s of allSteps) expect(s.srSummary).not.toMatch(/\bstep \d/i)
  })

  it('uses positive whole-number token counts', () => {
    for (const s of allSteps)
      for (const item of s.contextAdded) {
        expect(Number.isInteger(item.tokens)).toBe(true)
        expect(item.tokens).toBeGreaterThan(0)
      }
  })

  it('only highlights lines that exist in the file shown', () => {
    for (const s of allSteps)
      for (const b of s.workspace)
        if (b.kind === 'file' && b.highlightLines) {
          const [from, to] = b.highlightLines
          expect(from).toBeGreaterThanOrEqual(1)
          expect(to).toBeGreaterThanOrEqual(from)
          expect(to).toBeLessThanOrEqual(b.code.split('\n').length)
        }
  })
})

describe('context totals match the draft', () => {
  it('ends the main story at 16,500 tokens with the draft breakdown', () => {
    const snap = computeContext(trace.steps, trace.contextWindowTokens)
    expect(snap.total).toBe(16_500)
    expect(snap.byCategory).toEqual({
      system: 12_000,
      instructions: 450,
      user: 30,
      reasoning: 510,
      toolCall: 620,
      toolResult: 2_710,
      agent: 180,
    })
  })

  it('grows on every main step', () => {
    let previous = 0
    trace.steps.forEach((_, i) => {
      const { total } = computeContext(trace.steps.slice(0, i + 1), trace.contextWindowTokens)
      expect(total).toBeGreaterThan(previous)
      previous = total
    })
  })

  it('W1 has no CLAUDE.md and spends 940 tokens on its detour', () => {
    const w1 = trace.branches[0]
    expect(computeContext(branchHistory('w1'), 200_000).byCategory.instructions).toBe(0)
    const detour = w1.steps
      .filter((s) => ['w1-03', 'w1-04', 'w1-05', 'w1-06', 'w1-07'].includes(s.id))
      .flatMap((s) => s.contextAdded)
      .reduce((sum, i) => sum + i.tokens, 0)
    expect(detour).toBe(940)
  })

  it('W2 keeps everything up to and including the first edit', () => {
    const history = branchHistory('w2')
    expect(history.map((s) => s.id).slice(-3)).toEqual(['s09', 'w2-01', 'w2-02'])
  })
})

// The story's maths must be real (see docs/QUESTIONS.md Q1).
describe('the fictional pricing code behaves as the story says', () => {
  const VAT = 0.2
  const round = (x: number) => Math.round(x * 100) / 100

  const before = (subtotal: number, pct: number) => {
    const withTax = subtotal * (1 + VAT)
    if (pct === 0) return round(withTax)
    return round(withTax - subtotal * (pct / 100))
  }
  const firstFix = (subtotal: number, pct: number) => {
    if (pct === 0) return round(subtotal)
    return round(subtotal * (1 - pct / 100) * (1 + VAT))
  }
  const finalFix = (subtotal: number, pct: number) => round(subtotal * (1 - pct / 100) * (1 + VAT))

  it.each([
    // input,        before, firstFix, finalFix, expected
    [100, 0, 120, 100, 120, 120],
    [100, 10, 110, 108, 108, 108],
    [19.99, 0, 23.99, 19.99, 23.99, 23.99],
  ])('£%s at %s%%', (subtotal, pct, b, f1, f2, expected) => {
    expect(before(subtotal, pct)).toBe(b)
    expect(firstFix(subtotal, pct)).toBe(f1)
    expect(finalFix(subtotal, pct)).toBe(f2)
    expect(finalFix(subtotal, pct)).toBe(expected)
  })
})
