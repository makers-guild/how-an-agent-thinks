// [A] Sections below the explainer (SPEC A9): Five things, Glossary, Try it yourself.
import { RichText } from '../panels/text/RichText'
import { TERMS } from '../trace/terms'
import { FIVE_THINGS, TRY_IT } from './content'
import './sections.css'

export function ExplainerSections() {
  const glossary = Object.values(TERMS).sort((a, b) =>
    a.term.localeCompare(b.term, 'en', { sensitivity: 'base' }),
  )

  return (
    <div className="xs">
      <section className="xs-section" aria-labelledby="xs-five">
        <h2 id="xs-five">Five things that make agents work well</h2>
        <ol className="xs-five">
          {FIVE_THINGS.map((t) => (
            <li key={t.title}>
              <h3>{t.title}</h3>
              <p>
                <RichText text={t.text} />
              </p>
            </li>
          ))}
        </ol>
      </section>

      <section className="xs-section" aria-labelledby="xs-glossary">
        <h2 id="xs-glossary">Glossary</h2>
        <dl className="xs-glossary">
          {glossary.map((t) => (
            <div key={t.term}>
              <dt>{t.term}</dt>
              <dd>{t.definition}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="xs-section" aria-labelledby="xs-try">
        <h2 id="xs-try">Try it yourself</h2>
        <p>{TRY_IT.text}</p>
        <ul className="xs-links">
          {TRY_IT.links.map((l) => (
            <li key={l.href}>
              <a href={l.href} target="_blank" rel="noreferrer">
                {l.label}
                <span className="visually-hidden"> (opens in a new tab)</span>
              </a>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
