import { fireEvent, render, screen } from '@testing-library/react'
import { METER_NOTE } from './meter/categories'
import { Term } from './Term'
import { RichText } from './text/RichText'
import { parseRich, plainText, termIdsIn } from './text/markers'
import { TERMS } from '../trace/terms'
import { trace } from '../trace/trace'

/** Every piece of visible prose in the trace. */
function allTraceText(): string[] {
  const steps = [...trace.steps, ...trace.branches.flatMap((b) => b.steps)]
  const fromSteps = steps.flatMap((s) => [
    ...(s.message ? [s.message.text] : []),
    ...s.workspace.flatMap((b) =>
      b.kind === 'caption' || b.kind === 'narration'
        ? [b.text]
        : b.kind === 'reasoning'
          ? [b.text, ...(b.bullets ?? [])]
          : [],
    ),
  ])
  const c = trace.comparison
  return [
    ...fromSteps,
    ...trace.branches.flatMap((b) => [b.question, b.lesson]),
    c.chatbotAnswer,
    c.fairnessNote,
    ...c.rows.flatMap((r) => [r.label, r.chatbot, r.agent]),
  ]
}

describe('glossary data', () => {
  it('has a term and definition for every entry', () => {
    for (const [id, e] of Object.entries(TERMS)) {
      expect(id).toMatch(/^[a-z0-9-]+$/)
      expect(e.term.trim()).not.toBe('')
      expect(e.definition.length).toBeGreaterThan(20)
    }
  })

  it('covers every term the spec lists', () => {
    for (const id of [
      'agent',
      'context-window',
      'token',
      'tool-call',
      'tool-result',
      'claude-md',
      'unit-test',
      'diff',
      'ci',
      'hypothesis',
      'permission',
    ])
      expect(TERMS[id]).toBeDefined()
  })

  it('every {term:id} used in the story and meter note exists', () => {
    const used = [...allTraceText(), METER_NOTE].flatMap(termIdsIn)
    expect(used.length).toBeGreaterThan(0)
    for (const id of used) expect(TERMS, `unknown term "${id}"`).toHaveProperty(id)
  })

  it('no stray or malformed markers are left in the story', () => {
    for (const text of [...allTraceText(), METER_NOTE])
      expect(plainText(text, TERMS)).not.toMatch(/\{term/)
  })
})

describe('parseRich', () => {
  it('splits text and terms, with optional shown text', () => {
    expect(parseRich('An {term:agent} uses {term:tool|tools}.')).toEqual([
      { kind: 'text', text: 'An ' },
      { kind: 'term', id: 'agent', label: undefined },
      { kind: 'text', text: ' uses ' },
      { kind: 'term', id: 'tool', label: 'tools' },
      { kind: 'text', text: '.' },
    ])
  })
})

describe('Term', () => {
  const tip = () => screen.getByRole('tooltip', { hidden: true })

  it('links the word to its definition for screen readers', () => {
    render(<Term id="diff" />)
    const word = screen.getByRole('button', { name: 'diff' })
    expect(word).toHaveAccessibleDescription(/diff: A view of a change/)
  })

  it('shows the definition on hover and hides it when the mouse leaves', () => {
    render(<Term id="diff" />)
    expect(tip()).not.toBeVisible()
    fireEvent.mouseEnter(screen.getByRole('button'))
    expect(tip()).toBeVisible()
    fireEvent.mouseLeave(screen.getByRole('button'))
    expect(tip()).not.toBeVisible()
  })

  it('shows on keyboard focus and closes with Escape', () => {
    render(<Term id="diff" />)
    fireEvent.focus(screen.getByRole('button'))
    expect(tip()).toBeVisible()
    fireEvent.keyDown(screen.getByRole('button'), { key: 'Escape' })
    expect(tip()).not.toBeVisible()
  })

  it('stays open when tapped (tap elsewhere closes it)', () => {
    render(<Term id="diff" />)
    const word = screen.getByRole('button')
    fireEvent.mouseEnter(word)
    fireEvent.focus(word)
    fireEvent.click(word)
    expect(tip()).toBeVisible()
    fireEvent.blur(word)
    expect(tip()).not.toBeVisible()
  })

  it('renders plain text for an unknown id', () => {
    render(<Term id="nope">word</Term>)
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
    expect(screen.getByText('word')).toBeInTheDocument()
  })
})

describe('RichText', () => {
  it('renders markers as terms with their shown text', () => {
    render(
      <p>
        <RichText text="Uses {term:tool|tools} and a {term:diff}." />
      </p>,
    )
    expect(screen.getByRole('button', { name: 'tools' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'diff' })).toBeInTheDocument()
    expect(screen.getByText(/Uses/).textContent).toBe('Uses tools and a diff.')
  })
})
