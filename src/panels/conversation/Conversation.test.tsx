import { render, screen } from '@testing-library/react'
import { trace } from '../../trace/trace'
import type { Step } from '../../trace/types'
import { Conversation } from './Conversation'
import { messagesFrom } from './messages'

const main = (n: number) => trace.steps.slice(0, n)
function branchHistory(id: 'w1' | 'w2', upTo: number): Step[] {
  const b = trace.branches.find((x) => x.id === id)!
  const anchor = trace.steps.findIndex((s) => s.id === b.anchorStepId)
  const cut = b.replacesFrom === 'anchor' ? anchor : anchor + 1
  return [...trace.steps.slice(0, cut), ...b.steps.slice(0, upTo)]
}

describe('Conversation', () => {
  it('shows an empty state before anything happens', () => {
    render(<Conversation history={[]} />)
    expect(screen.getByText(/appears here/)).toBeInTheDocument()
  })

  it("shows the user's request at step 1", () => {
    render(<Conversation history={main(1)} />)
    const items = screen.getAllByRole('listitem')
    expect(items).toHaveLength(1)
    expect(items[0]).toHaveTextContent('You')
    expect(items[0]).toHaveTextContent(trace.request)
  })

  it('says the agent is working while it works', () => {
    render(<Conversation history={main(10)} />)
    expect(screen.getByText(/The agent is working/)).toBeInTheDocument()
  })

  it("adds the agent's summary at the end and stops saying it's working", () => {
    render(<Conversation history={main(19)} />)
    const items = screen.getAllByRole('listitem')
    expect(items).toHaveLength(2)
    expect(items[1]).toHaveTextContent('Agent')
    expect(items[1]).toHaveTextContent(/^AgentFixed\./)
    expect(screen.queryByText(/The agent is working/)).not.toBeInTheDocument()
  })

  it('shows the premature "Fixed" in the W2 branch, after the request', () => {
    render(<Conversation history={branchHistory('w2', 1)} />)
    const items = screen.getAllByRole('listitem')
    expect(items.map((i) => i.textContent)).toEqual([
      `You${trace.request}`,
      'AgentFixed. The discount now comes off before VAT, so a 10% voucher on £100 gives £108.',
    ])
  })
})

describe('messagesFrom', () => {
  it('only includes steps that carry a message, in order', () => {
    expect(messagesFrom(trace.steps).map((m) => m.stepId)).toEqual(['s01', 's19'])
  })
})
