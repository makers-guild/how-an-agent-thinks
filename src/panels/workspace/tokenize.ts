// [A] Tiny offline syntax colouring for the three languages the trace uses.
// Deliberately simple: it only has to make short, known snippets readable.

export type Language = 'ts' | 'md' | 'json'
export type TokenKind = 'keyword' | 'string' | 'number' | 'comment' | 'heading' | 'code' | 'plain'

const TS_KEYWORDS = new Set([
  'import',
  'from',
  'export',
  'const',
  'let',
  'function',
  'return',
  'if',
  'else',
  'number',
  'string',
  'boolean',
  'describe',
  'it',
  'expect',
])

const RULES: Record<Language, [TokenKind, RegExp][]> = {
  ts: [
    ['comment', /^\/\/.*/],
    ['string', /^("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`(?:[^`\\]|\\.)*`)/],
    ['number', /^\d+(?:\.\d+)?/],
    ['keyword', /^[A-Za-z_]\w*/],
  ],
  json: [
    ['string', /^"(?:[^"\\]|\\.)*"/],
    ['number', /^-?\d+(?:\.\d+)?/],
  ],
  md: [
    ['heading', /^#{1,6} .*/],
    ['code', /^`[^`]*`/],
  ],
}

/** Splits one line into coloured tokens. Exported for tests. */
export function tokenizeLine(line: string, language: Language): [TokenKind, string][] {
  // Block-comment lines (/** ... */ and " * ...") are coloured whole.
  if (language === 'ts' && /^\s*(\/\*|\*)/.test(line)) return [['comment', line]]
  const tokens: [TokenKind, string][] = []
  let rest = line
  let plain = ''
  const flush = () => {
    if (plain) tokens.push(['plain', plain])
    plain = ''
  }
  while (rest.length > 0) {
    let matched = false
    for (const [kind, re] of RULES[language]) {
      const m = re.exec(rest)
      if (!m || m[0].length === 0) continue
      // Words that aren't keywords stay plain.
      const k: TokenKind = kind === 'keyword' && !TS_KEYWORDS.has(m[0]) ? 'plain' : kind
      if (k === 'plain') plain += m[0]
      else {
        flush()
        tokens.push([k, m[0]])
      }
      rest = rest.slice(m[0].length)
      matched = true
      break
    }
    if (!matched) {
      plain += rest[0]
      rest = rest.slice(1)
    }
  }
  flush()
  return tokens
}
