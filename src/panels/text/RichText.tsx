// [A] Renders story text, turning {term:...} markers into <Term>s.
import { Term } from '../Term'
import { parseRich } from './markers'

export function RichText({ text }: { text: string }) {
  return (
    <>
      {parseRich(text).map((s, i) =>
        s.kind === 'text' ? (
          s.text
        ) : (
          <Term key={i} id={s.id}>
            {s.label}
          </Term>
        ),
      )}
    </>
  )
}
