// [B] Key-to-action mapping tests.
import { actionForKey } from './keyboard'

const ctx = { inBranch: false, lastIndex: 18 }

function press(key: string, target: EventTarget | null = document.body, extra = {}) {
  return actionForKey(
    {
      key,
      target,
      altKey: false,
      ctrlKey: false,
      metaKey: false,
      defaultPrevented: false,
      ...extra,
    },
    ctx,
  )
}

describe('actionForKey', () => {
  it('maps the shortcut keys', () => {
    expect(press('ArrowRight')).toEqual({ type: 'next' })
    expect(press('ArrowLeft')).toEqual({ type: 'prev' })
    expect(press(' ')).toEqual({ type: 'togglePlay' })
    expect(press('Home')).toEqual({ type: 'seek', index: 0 })
    expect(press('End')).toEqual({ type: 'seek', index: 18 })
    expect(press('x')).toBeNull()
  })

  it('Esc only acts inside a branch', () => {
    expect(press('Escape')).toBeNull()
    expect(
      actionForKey(
        {
          key: 'Escape',
          target: document.body,
          altKey: false,
          ctrlKey: false,
          metaKey: false,
          defaultPrevented: false,
        },
        { ...ctx, inBranch: true },
      ),
    ).toEqual({ type: 'exitBranch' })
  })

  it('ignores keys with modifiers, so browser shortcuts still work', () => {
    expect(press('ArrowLeft', document.body, { altKey: true })).toBeNull()
    expect(press('ArrowRight', document.body, { metaKey: true })).toBeNull()
    expect(press('Home', document.body, { ctrlKey: true })).toBeNull()
  })

  it('ignores keys already handled elsewhere, e.g. Esc closing a definition', () => {
    expect(press('Escape', document.body, { defaultPrevented: true })).toBeNull()
  })

  it('ignores keys typed into form fields', () => {
    for (const tag of ['input', 'textarea', 'select']) {
      expect(press('ArrowRight', document.createElement(tag))).toBeNull()
    }
  })

  it('leaves Space to buttons and links but still steps with arrows on them', () => {
    const button = document.createElement('button')
    expect(press(' ', button)).toBeNull()
    expect(press(' ', document.createElement('a'))).toBeNull()
    expect(press('ArrowRight', button)).toEqual({ type: 'next' })
  })
})
