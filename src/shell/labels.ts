// [B] Position text shared by the controls (visible) and the live region (spoken).
import type { StepView } from '../engine/types'

export function positionLabel(view: StepView, atComparison: boolean): string {
  if (atComparison) return 'Chatbot vs agent'
  const where = view.inBranch ? 'What if' : 'Step'
  return `${where} ${view.stepNumber} of ${view.stepCount}`
}

export function announcementFor(view: StepView, atComparison: boolean): string {
  if (atComparison) return 'End of the story. Chatbot vs agent comparison.'
  return `${positionLabel(view, false)}. ${view.current.srSummary}`
}
