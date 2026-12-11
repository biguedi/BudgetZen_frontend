import { describe, expect, it } from 'vitest'
import { monthLabel, presetRange, shiftMonth } from '~/utils/dates'

describe('utils/dates', () => {
  it('décale un mois, y compris en changeant d\'année', () => {
    expect(shiftMonth('2026-12', 1)).toBe('2027-01')
    expect(shiftMonth('2026-01', -1)).toBe('2025-12')
  })

  it('affiche le libellé du mois en français', () => {
    expect(monthLabel('2026-03')).toBe('Mars 2026')
  })

  it('calcule les périodes prédéfinies', () => {
    const r = presetRange('this_month')!
    expect(r.from.endsWith('-01')).toBe(true)
    expect(r.from <= r.to).toBe(true)
    expect(presetRange('all')).toBeNull()
  })
})
