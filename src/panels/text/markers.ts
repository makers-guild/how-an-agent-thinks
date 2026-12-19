// [A] Parses {term:id} and {term:id|shown text} markers (CONTRACTS.md §6).

export type RichSegment =
  { kind: 'text'; text: string } | { kind: 'term'; id: string; label?: string }

const MARKER = /\{term:([a-z0-9-]+)(?:\|([^}]+))?\}/g

export function parseRich(text: string): RichSegment[] {
  const out: RichSegment[] = []
  let last = 0
  for (const m of text.matchAll(MARKER)) {
    if (m.index > last) out.push({ kind: 'text', text: text.slice(last, m.index) })
    out.push({ kind: 'term', id: m[1], label: m[2] })
    last = m.index + m[0].length
  }
  if (last < text.length) out.push({ kind: 'text', text: text.slice(last) })
  return out
}

/** Every term id used in a piece of text. */
export function termIdsIn(text: string): string[] {
  return [...text.matchAll(MARKER)].map((m) => m[1])
}

/** The text with markers replaced by their shown words (for screen-reader summaries, tests). */
export function plainText(text: string, terms: Record<string, { term: string }>): string {
  return parseRich(text)
    .map((s) => (s.kind === 'text' ? s.text : (s.label ?? terms[s.id]?.term ?? s.id)))
    .join('')
}
