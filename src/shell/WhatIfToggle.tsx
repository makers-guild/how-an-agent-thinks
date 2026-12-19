// [B] The "What if?" button, shown only on a branch's anchor step.
import type { Ref } from 'react'
import type { Branch } from '../trace/types'

interface WhatIfToggleProps {
  branch: Branch
  onEnter: () => void
  buttonRef?: Ref<HTMLButtonElement>
}

export function WhatIfToggle({ branch, onEnter, buttonRef }: WhatIfToggleProps) {
  return (
    <div className="whatif-toggle">
      <button ref={buttonRef} type="button" className="button button--whatif" onClick={onEnter}>
        <span className="whatif-toggle__tag">What if?</span> {branch.question}
      </button>
    </div>
  )
}
