// [A] Context window calculation. Contract: docs/CONTRACTS.md §4.
import type { ContextCategory, ContextItem, Step } from './types'

export interface ContextSnapshot {
  total: number
  windowSize: number
  byCategory: Record<ContextCategory, number> // all categories present, zero if unused
  items: ContextItem[] // in order added, for the hover breakdown
  addedThisStep: ContextItem[]
}

/** Every category, in the order the meter shows them. */
export const CONTEXT_CATEGORIES: readonly ContextCategory[] = [
  'system',
  'instructions',
  'user',
  'reasoning',
  'toolCall',
  'toolResult',
  'agent',
]

function emptyByCategory(): Record<ContextCategory, number> {
  return Object.fromEntries(CONTEXT_CATEGORIES.map((c) => [c, 0])) as Record<
    ContextCategory,
    number
  >
}

/**
 * What is in the context window after the reader has seen `history`
 * (every step up to and including the current one, in reading order).
 * Pure: same input, same output, no side effects.
 */
export function computeContext(history: Step[], windowSize: number): ContextSnapshot {
  const items = history.flatMap((step) => step.contextAdded)
  const byCategory = emptyByCategory()
  for (const item of items) byCategory[item.category] += item.tokens
  const total = items.reduce((sum, item) => sum + item.tokens, 0)
  const addedThisStep = history.length > 0 ? [...history[history.length - 1].contextAdded] : []

  return { total, windowSize, byCategory, items, addedThisStep }
}
