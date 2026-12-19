// [B] Display metadata for loop stages, shared by the loop diagram and the scrubber ticks.
import type { LoopStage } from '../trace/types'

export const STAGE_LABEL: Record<LoopStage, string> = {
  task: 'Task in',
  plan: 'Plan',
  act: 'Act',
  observe: 'Observe',
  adjust: 'Adjust',
  done: 'Done',
}

/**
 * Each stage borrows the story colour of what happens in it: planning and adjusting are
 * reasoning, acting is a tool call, observing reads a tool result. The task starts with the
 * user's message and done ends with the agent's.
 */
export const STAGE_COLOR: Record<LoopStage, string> = {
  task: 'var(--color-user)',
  plan: 'var(--color-reasoning)',
  act: 'var(--color-tool-call)',
  observe: 'var(--color-tool-result)',
  adjust: 'var(--color-reasoning)',
  done: 'var(--color-agent)',
}
