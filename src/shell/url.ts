// [B] URL handling (CONTRACTS.md §8): ?step=<id> deep-links to a main step.
import type { Trace } from '../trace/types'

/** Main-story index for ?step=<id>, or 0 when it is missing or not a main step. */
export function stepIndexFromSearch(search: string, trace: Trace): number {
  const id = new URLSearchParams(search).get('step')
  if (!id) return 0
  const index = trace.steps.findIndex((step) => step.id === id)
  return index === -1 ? 0 : index
}

export function wantsPlayground(search: string): boolean {
  return new URLSearchParams(search).has('playground')
}
