/** Formatage des montants selon les préférences de l'utilisateur (PROF-03, PROF-04). */
export function useMoney() {
  const user = useCurrentUser()

  const locale = computed(() => user.value?.number_format || 'fr-FR')
  const defaultCurrency = computed(() => user.value?.currency || 'EUR')

  function format(value: number | string | null | undefined, currency?: string, opts: { sign?: boolean, compact?: boolean, decimals?: boolean } = {}): string {
    const n = typeof value === 'string' ? Number.parseFloat(value) : (value ?? 0)
    const cur = currency || defaultCurrency.value
    const noDecimals = ['XOF', 'XAF', 'JPY'].includes(cur) || opts.decimals === false
    try {
      const formatted = new Intl.NumberFormat(locale.value, {
        style: 'currency',
        currency: cur,
        notation: opts.compact ? 'compact' : 'standard',
        minimumFractionDigits: opts.compact || noDecimals ? 0 : 2,
        maximumFractionDigits: opts.compact ? 1 : noDecimals ? 0 : 2,
      }).format(Math.abs(n))
      if (!opts.sign) return n < 0 ? `−${formatted}` : formatted
      return `${n < 0 ? '−' : n > 0 ? '+' : ''}${formatted}`
    }
    catch {
      return `${n.toFixed(2)} ${cur}`
    }
  }

  /** Montant signé d'une transaction (− dépense, + revenu, ± virement). */
  function signed(t: { type: string, amount: string, transfer_direction?: string | null }): number {
    const a = Number.parseFloat(t.amount)
    if (t.type === 'expense' || t.transfer_direction === 'out') return -a
    return a
  }

  function percent(value: number | null | undefined, digits = 0): string {
    if (value === null || value === undefined) return '—'
    return new Intl.NumberFormat(locale.value, { maximumFractionDigits: digits }).format(value) + ' %'
  }

  return { format, signed, percent, locale, defaultCurrency }
}
