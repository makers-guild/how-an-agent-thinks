// [A] Which conversation messages the reader has seen.
import type { ConversationMessage, Step } from '../../trace/types'

/** Messages to show, in order. Exported for tests. */
export function messagesFrom(history: Step[]): (ConversationMessage & { stepId: string })[] {
  return history.flatMap((s) => (s.message ? [{ ...s.message, stepId: s.id }] : []))
}
