// [B] Banner shown throughout a What-if side trip, with a way back.
import type { Ref } from 'react'
import type { Branch } from '../trace/types'

interface WhatIfBannerProps {
  branch: Branch
  returnStepNumber: number
  onExit: () => void
  headingRef?: Ref<HTMLHeadingElement>
}

export function WhatIfBanner({ branch, returnStepNumber, onExit, headingRef }: WhatIfBannerProps) {
  return (
    <div className="whatif-banner">
      <div>
        <h2 ref={headingRef} tabIndex={-1} className="whatif-banner__title">
          What if… you're on a side trip
        </h2>
        <p className="whatif-banner__question">{branch.question}</p>
      </div>
      <button type="button" className="button" aria-keyshortcuts="Escape" onClick={onExit}>
        Exit to step {returnStepNumber}
      </button>
    </div>
  )
}
