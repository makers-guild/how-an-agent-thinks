// [B] Global keyboard shortcuts (CONTRACTS.md §8): ← → step, Space play/pause,
// Home/End jump, Esc leaves a branch.
import { useEffect, type Dispatch } from 'react'
import type { PlaybackAction } from '../engine/types'

interface ShortcutContext {
  inBranch: boolean
  lastIndex: number
}

type KeyEventLike = Pick<
  KeyboardEvent,
  'key' | 'target' | 'altKey' | 'ctrlKey' | 'metaKey' | 'defaultPrevented'
>

/** Text fields and other inputs keep their own keys, including the scrubber's arrows. */
function isFormField(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false
  if (target.isContentEditable) return true
  return ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)
}

/** Space already activates these, so it must not also toggle play. */
function activatesOnSpace(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false
  return (
    ['BUTTON', 'A', 'SUMMARY'].includes(target.tagName) || target.getAttribute('role') === 'button'
  )
}

export function actionForKey(event: KeyEventLike, ctx: ShortcutContext): PlaybackAction | null {
  if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return null
  if (isFormField(event.target)) return null

  switch (event.key) {
    case 'ArrowRight':
      return { type: 'next' }
    case 'ArrowLeft':
      return { type: 'prev' }
    case ' ':
      return activatesOnSpace(event.target) ? null : { type: 'togglePlay' }
    case 'Home':
      return { type: 'seek', index: 0 }
    case 'End':
      return { type: 'seek', index: ctx.lastIndex }
    case 'Escape':
      return ctx.inBranch ? { type: 'exitBranch' } : null
    default:
      return null
  }
}

export function useKeyboardShortcuts(dispatch: Dispatch<PlaybackAction>, ctx: ShortcutContext) {
  const { inBranch, lastIndex } = ctx
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      const action = actionForKey(event, { inBranch, lastIndex })
      if (!action) return
      event.preventDefault() // stops Space scrolling and Home/End jumping the page
      dispatch(action)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [dispatch, inBranch, lastIndex])
}
