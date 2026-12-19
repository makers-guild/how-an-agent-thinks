// [A] How each context category is named and coloured in the meter.
import type { ContextCategory } from '../../trace/types'

export const CATEGORY_INFO: Record<ContextCategory, { label: string; colorVar: string }> = {
  system: { label: 'System instructions and tools', colorVar: '--color-system' },
  instructions: { label: 'Project instructions', colorVar: '--color-instructions' },
  user: { label: 'Your messages', colorVar: '--color-user' },
  reasoning: { label: "Agent's reasoning", colorVar: '--color-reasoning' },
  toolCall: { label: 'Tool calls', colorVar: '--color-tool-call' },
  toolResult: { label: 'Tool results', colorVar: '--color-tool-result' },
  agent: { label: "Agent's replies", colorVar: '--color-agent' },
}

export const formatTokens = (n: number) => n.toLocaleString('en-GB')

/** Whole-number percentage, but never shows 0% for a non-empty window. */
export function percentOf(total: number, windowSize: number): string {
  if (total === 0) return '0%'
  const pct = (total / windowSize) * 100
  return pct < 1 ? '<1%' : `${Math.round(pct)}%`
}

export const METER_NOTE =
  "An {term:agent} can only work with what fits in its {term:context-window}: your messages, the files it reads, and the output of every command it runs, all counted in {term:token|tokens}. When the window fills up, older details have to be summarised or dropped. That's why focused tasks and clear instructions help."
