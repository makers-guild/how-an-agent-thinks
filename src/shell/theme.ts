// [B] Theme helpers. index.html applies the same logic inline before first paint.
export type Theme = 'light' | 'dark'

export const THEME_STORAGE_KEY = 'how-an-agent-thinks:theme'

export function readStoredTheme(): Theme | null {
  try {
    const value = window.localStorage.getItem(THEME_STORAGE_KEY)
    return value === 'light' || value === 'dark' ? value : null
  } catch {
    return null
  }
}

export function storeTheme(theme: Theme): void {
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, theme)
  } catch {
    // Storage blocked (private mode etc.): the choice just lasts for this visit.
  }
}

export function systemThemeQuery(): MediaQueryList | null {
  return typeof window.matchMedia === 'function'
    ? window.matchMedia('(prefers-color-scheme: dark)')
    : null
}

export function systemTheme(): Theme {
  return systemThemeQuery()?.matches ? 'dark' : 'light'
}

export function applyTheme(theme: Theme): void {
  document.documentElement.dataset.theme = theme
}
