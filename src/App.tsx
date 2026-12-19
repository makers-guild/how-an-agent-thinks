// [B] Owned by Track B. This is the only file that imports both halves (docs/CONTRACTS.md).
import { useLayoutEffect, useRef, useState } from 'react'
import { fixture } from './dev/fixture'
import { availableBranches, findBranch, isAtLesson } from './engine/playback'
import { usePlayback } from './engine/usePlayback'
import { ControlsBar } from './shell/ControlsBar'
import { useKeyboardShortcuts } from './shell/keyboard'
import { announcementFor } from './shell/labels'
import { LiveRegion } from './shell/LiveRegion'
import { LoopDiagram } from './shell/LoopDiagram'
// Stand-ins until Alex's src/panels and src/sections land (Phase 2).
import {
  ChatbotVsAgent,
  ContextMeter,
  ConversationPanel,
  ExplainerSections,
  WorkspacePanel,
} from './shell/StubPanels'
import { ThemeToggle } from './shell/ThemeToggle'
import { stepIndexFromSearch } from './shell/url'
import { WhatIfBanner } from './shell/WhatIfBanner'
import { WhatIfLesson } from './shell/WhatIfLesson'
import { WhatIfToggle } from './shell/WhatIfToggle'
import type { Trace } from './trace/types'

export default function App({ trace = fixture }: { trace?: Trace }) {
  const [initialIndex] = useState(() => stepIndexFromSearch(window.location.search, trace))
  const { state, view, dispatch } = usePlayback(trace, initialIndex)
  useKeyboardShortcuts(dispatch, { inBranch: view.inBranch, lastIndex: trace.steps.length - 1 })

  const { position, atComparison } = state
  const branch = position.mode === 'branch' ? findBranch(trace, position.branchId) : undefined
  const offered = availableBranches(state, trace)

  // Entering or leaving a branch removes the button that was pressed. Move focus to the
  // banner (entering) or back to the What-if button (leaving) instead of losing it.
  const bannerHeadingRef = useRef<HTMLHeadingElement>(null)
  const toggleRef = useRef<HTMLButtonElement>(null)
  const isFirstRender = useRef(true)
  const track = position.mode === 'branch' ? position.branchId : 'main'
  useLayoutEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false
      return
    }
    const focused = document.activeElement
    if (focused && focused !== document.body) return
    if (track === 'main') toggleRef.current?.focus()
    else bannerHeadingRef.current?.focus()
  }, [track])

  const exitBranch = () => dispatch({ type: 'exitBranch' })

  return (
    <div className="page">
      <header className="site-header">
        <div>
          <h1 className="site-header__title">How an agent thinks</h1>
          <p className="site-header__lede">
            Step through what an AI coding agent does when it is asked to fix a failing test.
          </p>
        </div>
        <ThemeToggle />
      </header>

      <main>
        <section className="explainer" aria-label="Step-by-step explainer">
          <LoopDiagram stage={view.current.stage} />

          {branch && position.mode === 'branch' && (
            <WhatIfBanner
              branch={branch}
              returnStepNumber={position.returnTo + 1}
              onExit={exitBranch}
              headingRef={bannerHeadingRef}
            />
          )}
          {offered.map((b, i) => (
            <WhatIfToggle
              key={b.id}
              branch={b}
              onEnter={() => dispatch({ type: 'enterBranch', branchId: b.id })}
              buttonRef={i === 0 ? toggleRef : undefined}
            />
          ))}
          {branch && isAtLesson(state, trace) && (
            <WhatIfLesson branch={branch} onExit={exitBranch} />
          )}

          {atComparison ? (
            <section className="comparison" aria-label="Chatbot vs agent">
              <ChatbotVsAgent trace={trace} />
            </section>
          ) : (
            <div className="panels">
              <section className="panel panel--conversation" aria-labelledby="panel-conversation">
                <h2 id="panel-conversation" className="panel__heading">
                  Conversation
                </h2>
                <div className="panel__body">
                  <ConversationPanel view={view} />
                </div>
              </section>
              <section className="panel panel--workspace" aria-labelledby="panel-workspace">
                <h2 id="panel-workspace" className="panel__heading">
                  Agent's workspace
                </h2>
                <div className="panel__body">
                  <WorkspacePanel view={view} />
                </div>
              </section>
              <section className="panel panel--context" aria-labelledby="panel-context">
                <h2 id="panel-context" className="panel__heading">
                  Context window
                </h2>
                <div className="panel__body">
                  <ContextMeter view={view} windowSize={trace.contextWindowTokens} />
                </div>
              </section>
            </div>
          )}

          <ControlsBar trace={trace} state={state} view={view} dispatch={dispatch} />
          <LiveRegion message={announcementFor(view, atComparison)} />
        </section>

        <ExplainerSections />
      </main>
    </div>
  )
}
