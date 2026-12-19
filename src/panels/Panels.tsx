// [A] The three panels with the props named in CONTRACTS.md §5.
// Each is a thin wrapper: the shell supplies the panel's visible heading and box.
import type { StepView } from '../engine/types'
import { Conversation } from './conversation/Conversation'
import { ContextMeterView } from './meter/ContextMeter'
import { StepWorkspace } from './workspace/WorkspaceBlocks'

export function ConversationPanel({ view }: { view: StepView }) {
  return <Conversation history={view.history} />
}

export function WorkspacePanel({ view }: { view: StepView }) {
  return <StepWorkspace step={view.current} />
}

export function ContextMeter({ view, windowSize }: { view: StepView; windowSize: number }) {
  return <ContextMeterView history={view.history} windowSize={windowSize} />
}
