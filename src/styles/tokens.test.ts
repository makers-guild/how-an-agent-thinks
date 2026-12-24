// [B] Checks the colour tokens meet WCAG AA contrast for text (4.5:1) in both themes.
import css from './tokens.css?raw'

function tokens(block: string): Record<string, string> {
  return Object.fromEntries(
    [...block.matchAll(/--([\w-]+):\s*(#[0-9a-fA-F]{6})/g)].map(([, name, hex]) => [name, hex]),
  )
}

const [lightBlock, darkBlock] = css.split("[data-theme='dark']")
const light = tokens(lightBlock)
const dark = { ...light, ...tokens(darkBlock) }

function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

const foregrounds = [
  'color-user',
  'color-reasoning',
  'color-tool-call',
  'color-tool-result',
  'color-system',
  'color-instructions',
  'color-agent',
  'text',
  'text-muted',
]
const backgrounds = ['bg', 'surface', 'surface-code']
const diffForegrounds = [
  'text',
  'text-muted',
  'color-reasoning',
  'color-tool-call',
  'color-tool-result',
]

describe.each([
  ['light', light],
  ['dark', dark],
])('%s theme', (_, theme) => {
  it.each(foregrounds)('--%s is AA readable on every surface', (fg) => {
    for (const bg of backgrounds) {
      expect(theme[fg], `--${fg}`).toBeDefined()
      expect(contrast(theme[fg], theme[bg]), `--${fg} on --${bg}`).toBeGreaterThanOrEqual(4.5)
    }
  })

  // Diff lines carry code: plain and muted text plus syntax colours (keywords, strings, numbers).
  it.each(['diff-add-bg', 'diff-del-bg'])('code on --%s is AA readable', (bg) => {
    for (const fg of diffForegrounds) {
      expect(contrast(theme[fg], theme[bg]), `--${fg} on --${bg}`).toBeGreaterThanOrEqual(4.5)
    }
  })
})
