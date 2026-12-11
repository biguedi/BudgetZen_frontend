import { describe, expect, it } from 'vitest'
import { mockNuxtImport } from '@nuxt/test-utils/runtime'

const user = ref<any>({ currency: 'EUR', number_format: 'fr-FR' })
mockNuxtImport('useCurrentUser', () => () => user)

describe('useMoney', () => {
  it('formate en euros au format français', () => {
    const { format } = useMoney()
    expect(format(1234.5).replace(/\s/g, ' ')).toBe('1 234,50 €')
  })

  it('ajoute le signe quand demandé', () => {
    const { format } = useMoney()
    expect(format(-12, undefined, { sign: true }).startsWith('−')).toBe(true)
    expect(format(12, undefined, { sign: true }).startsWith('+')).toBe(true)
  })

  it('n\'affiche pas de décimales pour le franc CFA', () => {
    const { format } = useMoney()
    expect(format(1500, 'XOF')).not.toMatch(/,\d{2}/)
  })

  it('calcule le montant signé d\'une transaction', () => {
    const { signed } = useMoney()
    expect(signed({ type: 'expense', amount: '10.50' })).toBe(-10.5)
    expect(signed({ type: 'income', amount: '10.50' })).toBe(10.5)
    expect(signed({ type: 'transfer', amount: '5', transfer_direction: 'out' })).toBe(-5)
  })
})
