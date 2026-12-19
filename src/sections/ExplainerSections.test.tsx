import { render, screen, within } from '@testing-library/react'
import { TERMS } from '../trace/terms'
import { termIdsIn } from '../panels/text/markers'
import { FIVE_THINGS, TRY_IT } from './content'
import { ExplainerSections } from './ExplainerSections'

describe('ExplainerSections', () => {
  beforeEach(() => {
    render(<ExplainerSections />)
  })

  it('lists the five things from the spec, in order', () => {
    const list = screen.getByRole('region', { name: 'Five things that make agents work well' })
    expect(
      within(list)
        .getAllByRole('heading', { level: 3 })
        .map((h) => h.textContent),
    ).toEqual([
      'Clear instructions',
      'Good tests',
      'Small tasks',
      'Human review',
      'Permission boundaries',
    ])
  })

  it('keeps each of the five to two or three sentences', () => {
    for (const t of FIVE_THINGS) {
      const sentences = t.text.split(/(?<=[.!?])\s+(?=[A-Z"{])/).length
      expect(sentences, t.title).toBeGreaterThanOrEqual(2)
      expect(sentences, t.title).toBeLessThanOrEqual(3)
    }
  })

  it('shows every glossary term, alphabetically', () => {
    const terms = within(screen.getByRole('region', { name: 'Glossary' }))
      .getAllByRole('term')
      .map((t) => t.textContent!)
    expect(terms).toHaveLength(Object.keys(TERMS).length)
    expect(terms).toEqual(
      [...terms].sort((a, b) => a.localeCompare(b, 'en', { sensitivity: 'base' })),
    )
  })

  it('links to the Claude Code docs in a new tab', () => {
    const links = within(screen.getByRole('region', { name: 'Try it yourself' })).getAllByRole(
      'link',
    )
    expect(links).toHaveLength(TRY_IT.links.length)
    for (const a of links) {
      expect(a.getAttribute('href')).toMatch(/^https:\/\/code\.claude\.com\/docs\//)
      expect(a).toHaveAttribute('target', '_blank')
      expect(a).toHaveAccessibleName(/opens in a new tab/)
    }
  })

  it('only uses known terms', () => {
    for (const t of FIVE_THINGS)
      for (const id of termIdsIn(t.text)) expect(TERMS).toHaveProperty(id)
  })
})
