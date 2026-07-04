import { ref, watch } from 'vue'

const THEME_STORAGE_KEY = 'journey-theme'

type Theme = 'light' | 'dark'

/** Detect system preference for dark mode */
function getSystemTheme(): Theme {
  return window.matchMedia('(prefers-color-scheme: dark)').matches
    ? 'dark'
    : 'light'
}

/** Read persisted theme from localStorage, falling back to system preference */
function getInitialTheme(): Theme {
  const stored = localStorage.getItem(THEME_STORAGE_KEY) as Theme | null
  if (stored === 'light' || stored === 'dark') {
    return stored
  }
  return getSystemTheme()
}

const currentTheme = ref<Theme>(getInitialTheme())

/** Apply theme class to document root element */
function applyTheme(theme: Theme) {
  const root = document.documentElement
  if (theme === 'dark') {
    root.classList.add('dark')
  } else {
    root.classList.remove('dark')
  }
}

// Apply on init
applyTheme(currentTheme.value)

// Persist and apply on change
watch(currentTheme, (newTheme) => {
  localStorage.setItem(THEME_STORAGE_KEY, newTheme)
  applyTheme(newTheme)
})

/** Toggle between light and dark themes */
export function useTheme() {
  function toggleTheme() {
    currentTheme.value = currentTheme.value === 'dark' ? 'light' : 'dark'
  }

  return {
    theme: currentTheme,
    toggleTheme,
  }
}
