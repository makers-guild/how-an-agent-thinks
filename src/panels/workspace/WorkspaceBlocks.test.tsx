import { render, screen } from '@testing-library/react'
import { trace } from '../../trace/trace'
import { parseDiff } from './diff'
import { tokenizeLine } from './tokenize'
import { StepWorkspace, WorkspaceBlockView } from './WorkspaceBlocks'

const allSteps = [...trace.steps, ...trace.branches.flatMap((b) => b.steps)]

describe('WorkspaceBlockView', () => {
  it('shows a tool call with its tool name and input', () => {
    render(
      <WorkspaceBlockView block={{ kind: 'toolCall', tool: 'Bash', input: 'npm run test:unit' }} />,
    )
    expect(screen.getByRole('region', { name: 'Tool call: Bash' })).toHaveTextContent(
      'npm run test:unit',
    )
  })

  it('shows reasoning bullets as a list', () => {
    render(<WorkspaceBlockView block={{ kind: 'reasoning', text: 'Plan:', bullets: ['a', 'b'] }} />)
    expect(screen.getAllByRole('listitem')).toHaveLength(2)
  })

  it('numbers file lines and highlights the requested range', () => {
    const { container } = render(
      <WorkspaceBlockView
        block={{
          kind: 'file',
          path: 'x.ts',
          language: 'ts',
          code: 'a\nb\nc\nd',
          highlightLines: [2, 3],
        }}
      />,
    )
    const hl = [...container.querySelectorAll('.ws-line-hl')].map((el) =>
      el.getAttribute('data-line'),
    )
    expect(hl).toEqual(['2', '3'])
  })

  it('makes code blocks keyboard-focusable so they can be scrolled', () => {
    render(<WorkspaceBlockView block={{ kind: 'terminal', lines: ['ok'] }} />)
    expect(screen.getByLabelText('Terminal output')).toHaveAttribute('tabindex', '0')
  })

  it('tells screen readers which diff lines were added or removed', () => {
    render(<WorkspaceBlockView block={{ kind: 'diff', path: 'p.ts', diff: ' keep\n-old\n+new' }} />)
    const diff = screen.getByLabelText('Diff of p.ts')
    expect(diff).toHaveTextContent('Removed: old')
    expect(diff).toHaveTextContent('Added: new')
  })
})

describe('parseDiff', () => {
  it('classifies lines by their first character', () => {
    expect(parseDiff(' a\n-b\n+c').map((l) => l.kind)).toEqual(['ctx', 'del', 'add'])
  })
})

describe('tokenizeLine', () => {
  it('colours keywords, strings and numbers in TypeScript', () => {
    const kinds = tokenizeLine('return "x" + 12;', 'ts').map(([k]) => k)
    expect(kinds).toContain('keyword')
    expect(kinds).toContain('string')
    expect(kinds).toContain('number')
  })

  it('treats doc-comment lines as comments but not multiplication', () => {
    expect(tokenizeLine(' * Total to charge', 'ts')).toEqual([['comment', ' * Total to charge']])
    expect(tokenizeLine('  subtotal * (1 + VAT_RATE)', 'ts').map(([k]) => k)).not.toContain(
      'comment',
    )
  })

  it('keeps the original text exactly', () => {
    const line = '  const discounted = subtotal * (1 - discountPercent / 100);'
    expect(
      tokenizeLine(line, 'ts')
        .map(([, t]) => t)
        .join(''),
    ).toBe(line)
  })
})

describe('StepWorkspace on the real trace', () => {
  it.each(allSteps.map((s) => [s.id, s] as const))('%s renders without errors', (_, step) => {
    const { unmount } = render(<StepWorkspace step={step} />)
    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent(step.title)
    unmount()
  })
})
