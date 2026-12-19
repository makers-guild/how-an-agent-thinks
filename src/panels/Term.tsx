// [A] A technical term with a definition on hover, keyboard focus or tap (CONTRACTS.md §6).
// The definition is linked with aria-describedby, so screen readers read it after the word.
// It is drawn in a portal so scrolling panels never clip it.
import { useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { TERMS } from '../trace/terms'
import './term.css'

const TIP_WIDTH = 288 // px, matches .term-tip max-width

export function Term({ id, children }: { id: string; children?: ReactNode }) {
  const entry = TERMS[id]
  const tipId = useId()
  const button = useRef<HTMLButtonElement>(null)
  const [open, setOpen] = useState(false)
  const [pos, setPos] = useState<{ top: number; left: number } | null>(null)

  useLayoutEffect(() => {
    if (!open || !button.current) return
    const r = button.current.getBoundingClientRect()
    const left = Math.max(8, Math.min(r.left, window.innerWidth - TIP_WIDTH - 8))
    setPos({ top: r.bottom + 6, left })
  }, [open])

  // Close when the page or a panel scrolls, so the tip never floats away from its word.
  useEffect(() => {
    if (!open) return
    const close = () => setOpen(false)
    window.addEventListener('scroll', close, true)
    window.addEventListener('resize', close)
    return () => {
      window.removeEventListener('scroll', close, true)
      window.removeEventListener('resize', close)
    }
  }, [open])

  if (!entry) return <>{children}</>

  return (
    <>
      <button
        ref={button}
        type="button"
        className="term"
        aria-describedby={tipId}
        data-open={open || undefined}
        onClick={() => setOpen(true)}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        onMouseEnter={() => setOpen(true)}
        onMouseLeave={() => setOpen(false)}
        onKeyDown={(e) => {
          if (e.key === 'Escape' && open) {
            e.stopPropagation() // don't also exit a What-if branch
            setOpen(false)
          }
        }}
      >
        {children ?? entry.term}
      </button>
      {createPortal(
        <span
          id={tipId}
          role="tooltip"
          className="term-tip"
          hidden={!open}
          style={pos ? { top: pos.top, left: pos.left } : undefined}
        >
          <strong>{entry.term}:</strong> {entry.definition}
        </span>,
        document.body,
      )}
    </>
  )
}
