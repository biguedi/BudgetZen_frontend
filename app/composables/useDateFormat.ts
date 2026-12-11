import { format as fmt, formatDistanceToNow, isToday, isYesterday, parseISO } from 'date-fns'
import { enUS, fr } from 'date-fns/locale'

/** Formatage des dates selon les préférences (PROF-04). */
export function useDateFormat() {
  const user = useCurrentUser()
  const loc = computed(() => (user.value?.locale === 'en' ? enUS : fr))

  const toDate = (d: string | Date) => (typeof d === 'string' ? parseISO(d) : d)

  function formatDate(d: string | Date | null | undefined, pattern?: string): string {
    if (!d) return '—'
    try { return fmt(toDate(d), pattern || user.value?.date_format || 'dd/MM/yyyy', { locale: loc.value }) }
    catch { return String(d) }
  }

  /** Libellé de regroupement par jour (TRX-02). */
  function dayLabel(d: string): string {
    const date = toDate(d)
    if (isToday(date)) return 'Aujourd\'hui'
    if (isYesterday(date)) return 'Hier'
    const label = fmt(date, 'EEEE d MMMM yyyy', { locale: loc.value })
    return label.charAt(0).toUpperCase() + label.slice(1)
  }

  function relative(d: string): string {
    return formatDistanceToNow(toDate(d), { addSuffix: true, locale: loc.value })
  }

  return { formatDate, dayLabel, relative, locale: loc }
}
