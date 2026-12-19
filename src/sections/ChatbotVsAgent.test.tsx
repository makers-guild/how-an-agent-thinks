import { render, screen, within } from '@testing-library/react'
import { trace } from '../trace/trace'
import { ChatbotVsAgent } from './ChatbotVsAgent'
import { parseMarkdown } from './markdown'

describe('ChatbotVsAgent', () => {
  beforeEach(() => {
    render(<ChatbotVsAgent trace={trace} />)
  })

  it('names the shared request', () => {
    expect(screen.getByText(trace.request)).toBeInTheDocument()
  })

  it("shows the chatbot's answer with its code suggestion", () => {
    const col = screen.getByRole('article', { name: 'A plain chatbot' })
    expect(col).toHaveTextContent("I can't see your code")
    expect(within(col).getByLabelText('Suggested code')).toHaveTextContent(
      'function calculateDiscount',
    )
  })

  it("shows the agent's verified summary and its final diff", () => {
    const col = screen.getByRole('article', { name: 'The agent' })
    expect(col).toHaveTextContent('All 12 unit tests pass')
    expect(within(col).getByLabelText('Diff of src/basket/pricing.ts')).toHaveTextContent(
      'Removed:',
    )
  })

  it('has one table row per comparison row', () => {
    const rows = within(screen.getByRole('table')).getAllByRole('row')
    expect(rows).toHaveLength(trace.comparison.rows.length + 1) // + header
    expect(screen.getByRole('rowheader', { name: 'Caught its own mistake?' })).toBeInTheDocument()
  })

  it('includes the fairness note', () => {
    expect(
      screen.getByText(/A chatbot given the code can give a better answer/),
    ).toBeInTheDocument()
  })
})

describe('parseMarkdown', () => {
  it('splits paragraphs and code fences', () => {
    expect(parseMarkdown('One.\n\n```ts\nconst a = 1;\n```\n\nTwo.')).toEqual([
      { kind: 'p', text: 'One.' },
      { kind: 'code', lang: 'ts', code: 'const a = 1;' },
      { kind: 'p', text: 'Two.' },
    ])
  })
})
