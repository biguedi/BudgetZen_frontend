import type { TransactionFilters } from '~/types'
import { presetRange } from '~/utils/dates'

const ARRAY_KEYS = ['category_ids', 'account_ids', 'tag_ids'] as const

/**
 * Filtres de la liste des transactions synchronisés avec l'URL (RECH-05) :
 * la vue peut être partagée ou rechargée.
 */
export function useFilters() {
  const route = useRoute()
  const router = useRouter()

  const filters = computed<TransactionFilters>(() => {
    const q = route.query
    const f: TransactionFilters = {}
    const str = (k: string) => (typeof q[k] === 'string' ? (q[k] as string) : undefined)
    f.period = str('period') || 'this_month'
    const range = presetRange(f.period)
    if (range) { f.from = range.from; f.to = range.to }
    if (f.period === 'custom') { f.from = str('from'); f.to = str('to') }
    f.type = (str('type') as any) || ''
    for (const k of ARRAY_KEYS) {
      const raw = q[k] ?? q[`${k}[]`]
      const arr = Array.isArray(raw) ? raw : raw ? String(raw).split(',') : []
      f[k] = arr.map(Number).filter(n => !Number.isNaN(n) && n > 0)
    }
    f.min_amount = str('min_amount') || ''
    f.max_amount = str('max_amount') || ''
    f.search = str('search') || ''
    f.sort = str('sort') || '-date'
    f.page = Number(str('page') || 1)
    return f
  })

  /** Paramètres envoyés à l'API. */
  const apiQuery = computed(() => {
    const f = filters.value
    const q: Record<string, any> = { sort: f.sort, page: f.page }
    if (f.from) q.from = f.from
    if (f.to) q.to = f.to
    if (f.type) q.type = f.type
    for (const k of ARRAY_KEYS) if (f[k]?.length) q[`${k}[]`] = f[k]
    if (f.min_amount) q.min_amount = f.min_amount
    if (f.max_amount) q.max_amount = f.max_amount
    if (f.search) q.search = f.search
    return q
  })

  function update(patch: Partial<TransactionFilters>, resetPage = true) {
    const next: Record<string, any> = { ...route.query }
    for (const [k, v] of Object.entries(patch)) {
      delete next[`${k}[]`]
      if (v === undefined || v === null || v === '' || (Array.isArray(v) && v.length === 0)) delete next[k]
      else next[k] = Array.isArray(v) ? v.join(',') : String(v)
    }
    if (patch.period && patch.period !== 'custom') { delete next.from; delete next.to }
    if (next.period === 'this_month') delete next.period
    if (next.sort === '-date') delete next.sort
    if (resetPage && !('page' in patch)) delete next.page
    router.replace({ query: next })
  }

  function reset() {
    router.replace({ query: {} })
  }

  const activeCount = computed(() => {
    const f = filters.value
    return [f.type, f.category_ids?.length, f.account_ids?.length, f.tag_ids?.length, f.min_amount, f.max_amount, f.search].filter(Boolean).length
  })

  return { filters, apiQuery, update, reset, activeCount }
}
