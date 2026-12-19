// [A] Renders one line of code with syntax colours (see tokenize.ts).
import type { ReactNode } from 'react'
import { tokenizeLine, type Language } from './tokenize'

export function HighlightedLine({ line, language }: { line: string; language: Language }) {
  const parts: ReactNode[] = tokenizeLine(line, language).map(([kind, text], i) =>
    kind === 'plain' ? (
      text
    ) : (
      <span key={i} className={`tok-${kind}`}>
        {text}
      </span>
    ),
  )
  return <>{parts}</>
}
