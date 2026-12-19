// [B] Light/dark switch. Follows the system setting until the visitor picks one.
import { useEffect, useState } from 'react'
import {
  applyTheme,
  readStoredTheme,
  storeTheme,
  systemTheme,
  systemThemeQuery,
  type Theme,
} from './theme'

export function ThemeToggle() {
  const [chosen, setChosen] = useState<Theme | null>(readStoredTheme)
  const [system, setSystem] = useState<Theme>(systemTheme)
  const theme = chosen ?? system

  useEffect(() => applyTheme(theme), [theme])

  useEffect(() => {
    const query = systemThemeQuery()
    if (!query) return
    const onChange = () => setSystem(query.matches ? 'dark' : 'light')
    query.addEventListener('change', onChange)
    return () => query.removeEventListener('change', onChange)
  }, [])

  function toggle() {
    const next: Theme = theme === 'dark' ? 'light' : 'dark'
    setChosen(next)
    storeTheme(next)
  }

  return (
    <button
      type="button"
      className="button button--small theme-toggle"
      aria-pressed={theme === 'dark'}
      onClick={toggle}
    >
      <span aria-hidden="true">{theme === 'dark' ? '☾' : '☀'}</span> Dark mode
    </button>
  )
}
