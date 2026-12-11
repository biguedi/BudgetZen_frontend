import { addMonths, endOfMonth, endOfYear, format, parseISO, startOfMonth, startOfYear, subMonths } from 'date-fns'
import { enUS, fr } from 'date-fns/locale'

export const toISO = (d: Date) => format(d, 'yyyy-MM-dd')
export const today = () => toISO(new Date())
export const currentMonth = () => format(new Date(), 'yyyy-MM')

export function shiftMonth(month: string, delta: number): string {
  return format(addMonths(parseISO(`${month}-01`), delta), 'yyyy-MM')
}

export function monthLabel(month: string, locale: 'fr' | 'en' = 'fr', short = false): string {
  const label = format(parseISO(`${month}-01`), short ? 'MMM yy' : 'MMMM yyyy', { locale: locale === 'en' ? enUS : fr })
  return label.charAt(0).toUpperCase() + label.slice(1)
}

/** Périodes prédéfinies du filtre (RECH-01). */
export function presetRange(preset: string): { from: string, to: string } | null {
  const now = new Date()
  switch (preset) {
    case 'this_month': return { from: toISO(startOfMonth(now)), to: toISO(endOfMonth(now)) }
    case 'last_month': { const d = subMonths(now, 1); return { from: toISO(startOfMonth(d)), to: toISO(endOfMonth(d)) } }
    case 'last_3_months': return { from: toISO(startOfMonth(subMonths(now, 2))), to: toISO(endOfMonth(now)) }
    case 'this_year': return { from: toISO(startOfYear(now)), to: toISO(endOfYear(now)) }
    default: return null
  }
}

export const PERIOD_PRESETS = [
  { value: 'this_month', label: 'Ce mois' },
  { value: 'last_month', label: 'Mois dernier' },
  { value: 'last_3_months', label: '3 derniers mois' },
  { value: 'this_year', label: 'Cette année' },
  { value: 'all', label: 'Tout' },
  { value: 'custom', label: 'Période personnalisée' },
]
