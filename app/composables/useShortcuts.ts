/** Raccourci clavier « N » pour l'ajout rapide (TRX-06). */
export function useShortcuts() {
  const ui = useUiStore()

  function onKey(e: KeyboardEvent) {
    const el = e.target as HTMLElement | null
    const typing = el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.tagName === 'SELECT' || el.isContentEditable)
    if (typing || e.ctrlKey || e.metaKey || e.altKey) return
    if (e.key === 'n' || e.key === 'N') {
      e.preventDefault()
      ui.openNewTransaction()
    }
  }

  onMounted(() => window.addEventListener('keydown', onKey))
  onBeforeUnmount(() => window.removeEventListener('keydown', onKey))
}
