// [B] The lesson card at the end of a What-if side trip.
import type { Branch } from '../trace/types'

export function WhatIfLesson({ branch, onExit }: { branch: Branch; onExit: () => void }) {
  return (
    <aside className="whatif-lesson" aria-label="What this side trip shows">
      <p className="whatif-lesson__label">What this shows</p>
      <p className="whatif-lesson__text">{branch.lesson}</p>
      <button type="button" className="button button--primary" onClick={onExit}>
        Back to the story
      </button>
    </aside>
  )
}
