type Theme = 'light' | 'dark' | 'system'

/** Thème clair / sombre / automatique (PROF-06), stratégie « class » de Tailwind. */
export function useTheme() {
  const theme = useState<Theme>('theme', () => (import.meta.client ? (localStorage.getItem('bz-theme') as Theme) : null) || 'system')

  function apply(t: Theme = theme.value) {
    if (!import.meta.client) return
    const dark = t === 'dark' || (t === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches)
    document.documentElement.classList.toggle('dark', dark)
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? '#0E0A17' : '#086313')
  }

  function set(t: Theme) {
    theme.value = t
    localStorage.setItem('bz-theme', t)
    apply(t)
  }

  const isDark = computed(() => {
    if (!import.meta.client) return false
    return theme.value === 'dark' || (theme.value === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches)
  })

  return { theme, set, apply, isDark }
}
