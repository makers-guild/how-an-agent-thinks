// [B] Polite live region that announces each step change to screen readers.
import { useState } from 'react'

/** Stays silent on page load and speaks from the first change onwards. */
export function LiveRegion({ message }: { message: string }) {
  const [initial] = useState(message)
  const [changed, setChanged] = useState(false)
  if (!changed && message !== initial) setChanged(true)

  return (
    <div className="visually-hidden" role="status" aria-live="polite" aria-atomic="true">
      {changed ? message : ''}
    </div>
  )
}
