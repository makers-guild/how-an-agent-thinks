// [A] Context window meter (SPEC A6).
// Built around `history`; ContextMeter({ view, windowSize }) becomes a one-line wrapper
// once src/engine/types.ts exists.
import { useId, useState, type CSSProperties } from 'react'
import { CONTEXT_CATEGORIES, computeContext } from '../../trace/context'
import type { Step } from '../../trace/types'
import { CATEGORY_INFO, formatTokens, percentOf } from './categories'
import './meter.css'

const colour = (v: string): CSSProperties => ({ ['--seg' as string]: `var(${v})` })

export function ContextMeterView({ history, windowSize }: { history: Step[]; windowSize: number }) {
  const snap = computeContext(history, windowSize)
  // Opened and closed by click/tap only; stays as the reader left it while they step through.
  const [open, setOpen] = useState(false)
  const breakdownId = useId()

  const used = CONTEXT_CATEGORIES.filter((c) => snap.byCategory[c] > 0)
  const added = snap.addedThisStep.reduce((s, i) => s + i.tokens, 0)
  const newItems = new Set(snap.addedThisStep)

  return (
    <div className="meter" onKeyDown={(e) => e.key === 'Escape' && setOpen(false)}>
      <h2 className="meter-title">Context window</h2>

      <p className="meter-figure">
        <strong>{formatTokens(snap.total)}</strong> of {formatTokens(windowSize)} tokens (
        {percentOf(snap.total, windowSize)})
        {added > 0 && <span className="meter-added"> · +{formatTokens(added)} this step</span>}
      </p>

      {/* True scale: honest, and small, because real windows are big. */}
      <div
        className="meter-scale"
        role="meter"
        aria-label="Context window used"
        aria-valuemin={0}
        aria-valuemax={windowSize}
        aria-valuenow={snap.total}
        aria-valuetext={`${formatTokens(snap.total)} of ${formatTokens(windowSize)} tokens`}
      >
        <div
          className="meter-scale-fill"
          style={{ width: `${(snap.total / windowSize) * 100}%` }}
        />
      </div>

      <div className="meter-mix-wrap">
        <p className="meter-mix-label">What's in it</p>
        <div className="meter-mix" aria-hidden="true">
          {used.map((c) => (
            <div
              key={c}
              className="meter-seg"
              style={{ ...colour(CATEGORY_INFO[c].colorVar), flexGrow: snap.byCategory[c] }}
              title={`${CATEGORY_INFO[c].label}: ${formatTokens(snap.byCategory[c])}`}
            />
          ))}
        </div>

        <button
          type="button"
          className="meter-toggle"
          aria-expanded={open}
          aria-controls={breakdownId}
          onClick={() => setOpen((o) => !o)}
        >
          {open ? 'Hide breakdown' : 'Show breakdown'}
        </button>

        <div id={breakdownId} className="meter-breakdown" hidden={!open}>
          <table>
            <caption className="visually-hidden">Context window contents, in tokens</caption>
            <tbody>
              {used.map((c) => (
                <CategoryRows
                  key={c}
                  category={c}
                  total={snap.byCategory[c]}
                  items={snap.items.filter((i) => i.category === c)}
                  isNew={(i) => newItems.has(i)}
                />
              ))}
            </tbody>
            <tfoot>
              <tr>
                <th scope="row">Total</th>
                <td>{formatTokens(snap.total)}</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>

      <p className="meter-note">
        An agent can only work with what fits in its context window: your messages, the files it
        reads, and the output of every command it runs. When the window fills up, older details have
        to be summarised or dropped. That's why focused tasks and clear instructions help.
      </p>
      <p className="meter-illustrative">Token figures are illustrative.</p>
    </div>
  )
}

function CategoryRows({
  category,
  total,
  items,
  isNew,
}: {
  category: keyof typeof CATEGORY_INFO
  total: number
  items: ReturnType<typeof computeContext>['items']
  isNew: (i: (typeof items)[number]) => boolean
}) {
  const info = CATEGORY_INFO[category]
  return (
    <>
      <tr className="meter-cat">
        <th scope="row">
          <span className="meter-swatch" style={colour(info.colorVar)} aria-hidden="true" />
          {info.label}
        </th>
        <td>{formatTokens(total)}</td>
      </tr>
      {items.map((item, i) => (
        <tr key={i} className={isNew(item) ? 'meter-item meter-new' : 'meter-item'}>
          <th scope="row">
            {item.label}
            {isNew(item) && <span className="meter-new-tag"> new</span>}
          </th>
          <td>{formatTokens(item.tokens)}</td>
        </tr>
      ))}
    </>
  )
}
