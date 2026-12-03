import { useCallback, useState } from 'react'

const STORAGE_KEY = 'uj-theme'
const DARK = 'dark'
const LIGHT = 'light'

/** Resolves the theme the inline <head> script already applied. */
function readTheme() {
  if (typeof document === 'undefined') return LIGHT
  return document.documentElement.dataset.theme === DARK ? DARK : LIGHT
}

function applyTheme(theme) {
  const root = document.documentElement
  root.dataset.theme = theme
  root.style.colorScheme = theme

  const meta = document.querySelector('meta[name="theme-color"]')
  if (meta) meta.setAttribute('content', theme === DARK ? '#171310' : '#FBF7F1')

  try {
    localStorage.setItem(STORAGE_KEY, theme)
  } catch {
    /* storage can be blocked in private mode — the toggle still works */
  }
}

/**
 * Light/dark theme state, persisted to localStorage.
 * The initial value is set before paint by the inline script in index.html,
 * so this hook only mirrors and updates it (no flash of the wrong theme).
 */
export function useTheme() {
  const [theme, setTheme] = useState(readTheme)

  const toggle = useCallback(() => {
    setTheme((current) => {
      const next = current === DARK ? LIGHT : DARK
      applyTheme(next)
      return next
    })
  }, [])

  return { theme, toggle }
}
