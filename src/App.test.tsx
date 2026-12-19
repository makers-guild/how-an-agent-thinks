// [B] Shell integration tests: App driven through its real controls and keyboard.
import { fireEvent, render, screen, within } from '@testing-library/react'
import App from './App'
import { trace as story } from './trace/trace'
import type { Step, Trace } from './trace/types'

// The real story: every test runs over all main steps and both branches.
const trace: Trace = story

beforeEach(() => {
  window.history.replaceState(null, '', '/')
  delete document.documentElement.dataset.theme
  window.localStorage.clear()
})

const next = () => fireEvent.click(screen.getByRole('button', { name: /next/i }))
const prev = () => fireEvent.click(screen.getByRole('button', { name: /previous/i }))
const key = (k: string, target: Element | Window = window) => fireEvent.keyDown(target, { key: k })

function positionText(): string {
  return screen.getByText(/^(Step|What if) \d+ of \d+$|^Chatbot vs agent$/, {
    selector: '.controls__position',
  }).textContent!
}

/** The step the controls say we are on. */
function shownStep(): Step {
  const [, track, n] = positionText().match(/^(Step|What if) (\d+) of/)!
  if (track === 'Step') return trace.steps[Number(n) - 1]
  const banner = screen.getByRole('heading', { name: /side trip/i }).parentElement!
  const branch = trace.branches.find((b) => within(banner).queryByText(b.question))!
  return branch.steps[Number(n) - 1]
}

function activeStage(container: HTMLElement): string | undefined {
  const active = container.querySelectorAll<SVGGElement>('[data-active="true"]')
  expect(active).toHaveLength(1)
  return active[0].dataset.stage
}

function goToMain(index: number) {
  fireEvent.change(screen.getByLabelText('Position in the story'), {
    target: { value: String(index) },
  })
}

function anchorIndex(branchId: string): number {
  const branch = trace.branches.find((b) => b.id === branchId)!
  return trace.steps.findIndex((s) => s.id === branch.anchorStepId)
}

describe('page', () => {
  it('renders the heading, loop diagram, three panels and controls', () => {
    render(<App trace={trace} />)
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('How an agent thinks')
    expect(screen.getByRole('img', { name: /agent loop/i })).toBeInTheDocument()
    for (const name of ['Conversation', "Agent's workspace", 'Context window']) {
      expect(screen.getByRole('region', { name })).toBeInTheDocument()
    }
    expect(screen.getByRole('group', { name: 'Playback controls' })).toBeInTheDocument()
    expect(positionText()).toBe(`Step 1 of ${trace.steps.length}`)
  })
})

describe('loop diagram', () => {
  it('highlights the current stage on every main step', () => {
    const { container } = render(<App trace={trace} />)
    for (let i = 0; i < trace.steps.length; i++) {
      expect(shownStep().id).toBe(trace.steps[i].id)
      expect(activeStage(container)).toBe(trace.steps[i].stage)
      next()
    }
  })

  it.each(trace.branches.map((b) => [b.id, b] as const))(
    'highlights the current stage on every step of branch %s',
    (_, branch) => {
      const { container } = render(<App trace={trace} />)
      goToMain(anchorIndex(branch.id))
      fireEvent.click(screen.getByRole('button', { name: new RegExp(branch.question) }))
      for (const step of branch.steps) {
        expect(shownStep().id).toBe(step.id)
        expect(activeStage(container)).toBe(step.stage)
        next()
      }
    },
  )
})

describe.each(trace.branches.map((b) => [b.id, b] as const))('branch %s', (_, branch) => {
  const anchor = anchorIndex(branch.id)
  const question = new RegExp(branch.question.replace(/[?]/g, '\\?'))
  const enter = () => fireEvent.click(screen.getByRole('button', { name: question }))

  it('is only offered on its anchor step', () => {
    render(<App trace={trace} />)
    for (let i = 0; i < trace.steps.length; i++) {
      goToMain(i)
      expect(!!screen.queryByRole('button', { name: question })).toBe(i === anchor)
    }
  })

  it('enter, step, exit button: back on the anchor and focus on the toggle', () => {
    render(<App trace={trace} />)
    goToMain(anchor)
    enter()
    expect(screen.getByRole('heading', { name: /side trip/i })).toHaveFocus()
    expect(positionText()).toBe(`What if 1 of ${branch.steps.length}`)
    if (branch.steps.length > 1) next()
    fireEvent.click(screen.getByRole('button', { name: `Exit to step ${anchor + 1}` }))
    expect(positionText()).toBe(`Step ${anchor + 1} of ${trace.steps.length}`)
    expect(screen.getByRole('button', { name: question })).toHaveFocus()
  })

  it('enter, step, go back past its start: back on the anchor', () => {
    render(<App trace={trace} />)
    goToMain(anchor)
    enter()
    const stepped = branch.steps.length > 1
    if (stepped) next()
    // Back to the branch's first step, then once more to leave it.
    for (let i = 0; i <= (stepped ? 1 : 0); i++) prev()
    expect(positionText()).toBe(`Step ${anchor + 1} of ${trace.steps.length}`)
  })

  it('Esc leaves the branch', () => {
    render(<App trace={trace} />)
    goToMain(anchor)
    enter()
    key('Escape')
    expect(positionText()).toBe(`Step ${anchor + 1} of ${trace.steps.length}`)
  })

  it('Esc that closes an open term definition stays in the branch', () => {
    const { container } = render(<App trace={trace} />)
    goToMain(anchor)
    enter()
    // Step through the branch until a term is on screen.
    let term = container.querySelector<HTMLButtonElement>('.panels button.term')
    for (let i = 1; !term && i < branch.steps.length; i++) {
      next()
      term = container.querySelector<HTMLButtonElement>('.panels button.term')
    }
    if (!term) return // this branch shows no terms; nothing to check
    const where = positionText()
    fireEvent.focus(term)
    fireEvent.keyDown(term, { key: 'Escape' })
    expect(positionText()).toBe(where)
    // With the definition closed, the next Esc leaves the branch as usual.
    fireEvent.keyDown(term, { key: 'Escape' })
    expect(positionText()).toBe(`Step ${anchor + 1} of ${trace.steps.length}`)
  })

  it('shows the lesson card on the last step, and "Back to the story" returns', () => {
    render(<App trace={trace} />)
    goToMain(anchor)
    enter()
    for (let i = 1; i < branch.steps.length; i++) {
      expect(screen.queryByText(branch.lesson)).not.toBeInTheDocument()
      next()
    }
    expect(screen.getByText(branch.lesson)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Back to the story' }))
    expect(positionText()).toBe(`Step ${anchor + 1} of ${trace.steps.length}`)
    expect(screen.getByRole('button', { name: question })).toHaveFocus()
  })

  it('the scrubber leaves the branch', () => {
    render(<App trace={trace} />)
    goToMain(anchor)
    enter()
    goToMain(0)
    expect(positionText()).toBe(`Step 1 of ${trace.steps.length}`)
    expect(screen.queryByRole('heading', { name: /side trip/i })).not.toBeInTheDocument()
  })
})

describe('controls', () => {
  it('Previous and Next step through, and Next past the end shows the comparison', () => {
    render(<App trace={trace} />)
    next()
    expect(positionText()).toBe(`Step 2 of ${trace.steps.length}`)
    prev()
    expect(positionText()).toBe(`Step 1 of ${trace.steps.length}`)
    goToMain(trace.steps.length - 1)
    next()
    expect(screen.getByRole('region', { name: 'Chatbot vs agent' })).toBeInTheDocument()
    expect(screen.queryByRole('region', { name: 'Conversation' })).not.toBeInTheDocument()
    prev()
    expect(screen.getByRole('region', { name: 'Conversation' })).toBeInTheDocument()
  })

  it('Previous on step 1 is marked disabled and keeps focus', () => {
    render(<App trace={trace} />)
    const button = screen.getByRole('button', { name: /previous/i })
    expect(button).toHaveAttribute('aria-disabled', 'true')
    button.focus()
    fireEvent.click(button)
    expect(button).toHaveFocus()
    expect(positionText()).toBe(`Step 1 of ${trace.steps.length}`)
  })

  it('Play toggles to Pause', () => {
    render(<App trace={trace} />)
    fireEvent.click(screen.getByRole('button', { name: /play/i }))
    expect(screen.getByRole('button', { name: /pause/i })).toBeInTheDocument()
  })

  it('speed buttons show which speed is selected', () => {
    render(<App trace={trace} />)
    const speed = screen.getByRole('group', { name: 'Speed' })
    expect(within(speed).getByRole('button', { name: '1×' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    fireEvent.click(within(speed).getByRole('button', { name: '2×' }))
    expect(within(speed).getByRole('button', { name: '2×' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    expect(within(speed).getByRole('button', { name: '1×' })).toHaveAttribute(
      'aria-pressed',
      'false',
    )
  })

  it('the scrubber describes the step it is on', () => {
    render(<App trace={trace} />)
    goToMain(1)
    expect(screen.getByLabelText('Position in the story')).toHaveAttribute(
      'aria-valuetext',
      `Step 2 of ${trace.steps.length}: ${trace.steps[1].title}`,
    )
  })
})

describe('keyboard', () => {
  it('arrows step, Home and End jump', () => {
    render(<App trace={trace} />)
    key('ArrowRight')
    expect(positionText()).toBe(`Step 2 of ${trace.steps.length}`)
    key('ArrowLeft')
    expect(positionText()).toBe(`Step 1 of ${trace.steps.length}`)
    key('End')
    expect(positionText()).toBe(`Step ${trace.steps.length} of ${trace.steps.length}`)
    key('Home')
    expect(positionText()).toBe(`Step 1 of ${trace.steps.length}`)
  })

  it('Space toggles play and does not scroll the page', () => {
    render(<App trace={trace} />)
    const event = new KeyboardEvent('keydown', { key: ' ', cancelable: true, bubbles: true })
    fireEvent(document.body, event)
    expect(event.defaultPrevented).toBe(true)
    expect(screen.getByRole('button', { name: /pause/i })).toBeInTheDocument()
  })

  it('shortcuts do not fire from the scrubber or a text field', () => {
    render(<App trace={trace} />)
    key('ArrowRight', screen.getByLabelText('Position in the story'))
    expect(positionText()).toBe(`Step 1 of ${trace.steps.length}`)

    const input = document.createElement('input')
    document.body.appendChild(input)
    key(' ', input)
    key('ArrowRight', input)
    expect(positionText()).toBe(`Step 1 of ${trace.steps.length}`)
    expect(screen.getByRole('button', { name: /play/i })).toBeInTheDocument()
    input.remove()
  })
})

describe('live region', () => {
  it('is silent on load, then announces each step', () => {
    render(<App trace={trace} />)
    const status = screen.getByRole('status')
    expect(status).toHaveTextContent('')
    next()
    expect(status).toHaveTextContent(`Step 2 of ${trace.steps.length}. ${trace.steps[1].srSummary}`)
  })

  it('announces branch steps as "What if"', () => {
    const branch = trace.branches[0]
    render(<App trace={trace} />)
    goToMain(anchorIndex(branch.id))
    fireEvent.click(screen.getByRole('button', { name: new RegExp(branch.question) }))
    expect(screen.getByRole('status')).toHaveTextContent(
      `What if 1 of ${branch.steps.length}. ${branch.steps[0].srSummary}`,
    )
  })
})

describe('URL', () => {
  it('?step=<id> opens on that main step', () => {
    const last = trace.steps[trace.steps.length - 1]
    window.history.replaceState(null, '', `/?step=${last.id}`)
    render(<App trace={trace} />)
    expect(positionText()).toBe(`Step ${trace.steps.length} of ${trace.steps.length}`)
  })

  it('an unknown or branch step id opens on step 1', () => {
    window.history.replaceState(null, '', '/?step=w1-01')
    render(<App trace={trace} />)
    expect(positionText()).toBe(`Step 1 of ${trace.steps.length}`)
  })
})

describe('theme', () => {
  it('defaults to the system theme and toggles', () => {
    render(<App trace={trace} />)
    // jsdom has no matchMedia, so the system theme reads as light.
    expect(document.documentElement.dataset.theme).toBe('light')
    const toggle = screen.getByRole('button', { name: /dark mode/i })
    expect(toggle).toHaveAttribute('aria-pressed', 'false')
    fireEvent.click(toggle)
    expect(document.documentElement.dataset.theme).toBe('dark')
    expect(toggle).toHaveAttribute('aria-pressed', 'true')
  })
})
