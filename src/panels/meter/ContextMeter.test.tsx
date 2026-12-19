import { fireEvent, render, screen, within } from '@testing-library/react'
import { trace } from '../../trace/trace'
import { ContextMeterView } from './ContextMeter'
import { percentOf } from './categories'

const W = trace.contextWindowTokens
const main = (n: number) => trace.steps.slice(0, n)

describe('ContextMeterView', () => {
  it('shows the true-scale figure', () => {
    render(<ContextMeterView history={main(19)} windowSize={W} />)
    expect(screen.getByText(/of 200,000 tokens \(8%\)/)).toHaveTextContent('16,500')
    expect(screen.getByRole('meter')).toHaveAttribute('aria-valuenow', '16500')
  })

  it('shows how much this step added', () => {
    render(<ContextMeterView history={main(5)} windowSize={W} />)
    expect(screen.getByText(/\+620 this step/)).toBeInTheDocument()
  })

  it('hides the breakdown until asked, then shows it', () => {
    render(<ContextMeterView history={main(5)} windowSize={W} />)
    const button = screen.getByRole('button', { name: 'Show breakdown' })
    expect(button).toHaveAttribute('aria-expanded', 'false')
    expect(screen.queryByRole('table')).not.toBeInTheDocument()
    fireEvent.click(button)
    expect(screen.getByRole('button', { name: 'Hide breakdown' })).toHaveAttribute(
      'aria-expanded',
      'true',
    )
    expect(screen.getByRole('table')).toBeInTheDocument()
  })

  it('does not open on hover', () => {
    render(<ContextMeterView history={main(5)} windowSize={W} />)
    fireEvent.mouseEnter(screen.getByText("What's in it").parentElement!)
    expect(screen.queryByRole('table')).not.toBeInTheDocument()
  })

  it('stays open while the reader steps forward, until clicked again', () => {
    const { rerender } = render(<ContextMeterView history={main(5)} windowSize={W} />)
    fireEvent.click(screen.getByRole('button', { name: 'Show breakdown' }))
    rerender(<ContextMeterView history={main(6)} windowSize={W} />)
    rerender(<ContextMeterView history={main(7)} windowSize={W} />)
    expect(screen.getByRole('table')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Hide breakdown' }))
    rerender(<ContextMeterView history={main(8)} windowSize={W} />)
    expect(screen.queryByRole('table')).not.toBeInTheDocument()
  })

  it('closes a pinned breakdown with Escape', () => {
    render(<ContextMeterView history={main(5)} windowSize={W} />)
    fireEvent.click(screen.getByRole('button', { name: 'Show breakdown' }))
    fireEvent.keyDown(screen.getByRole('button', { name: 'Hide breakdown' }), { key: 'Escape' })
    expect(screen.queryByRole('table')).not.toBeInTheDocument()
  })

  it.each(trace.steps.map((s, i) => [s.id, i + 1] as const))(
    'at %s, the item rows in the breakdown add up to the total shown',
    (_, n) => {
      render(<ContextMeterView history={main(n)} windowSize={W} />)
      fireEvent.click(screen.getByRole('button', { name: 'Show breakdown' }))
      const table = screen.getByRole('table')
      const num = (el: Element) => Number(el.textContent!.replace(/,/g, ''))
      const items = within(table)
        .getAllByRole('row')
        .filter((r) => r.classList.contains('meter-item'))
        .map((r) => num(r.querySelector('td')!))
      const total = num(table.querySelector('tfoot td')!)
      expect(items.reduce((a, b) => a + b, 0)).toBe(total)
    },
  )

  it('marks what was added this step as new', () => {
    render(<ContextMeterView history={main(5)} windowSize={W} />)
    fireEvent.click(screen.getByRole('button', { name: 'Show breakdown' }))
    const fresh = document.querySelectorAll('.meter-new')
    expect(fresh).toHaveLength(1)
    expect(fresh[0]).toHaveTextContent('Test output (1 failing)')
  })

  it('says the figures are illustrative', () => {
    render(<ContextMeterView history={main(1)} windowSize={W} />)
    expect(screen.getByText(/illustrative/)).toBeInTheDocument()
  })
})

describe('percentOf', () => {
  it('rounds, and never shows 0% for a non-empty window', () => {
    expect(percentOf(0, W)).toBe('0%')
    expect(percentOf(30, W)).toBe('<1%')
    expect(percentOf(12_030, W)).toBe('6%')
    expect(percentOf(16_500, W)).toBe('8%')
  })
})
