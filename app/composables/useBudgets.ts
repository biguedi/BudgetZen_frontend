import type { Budget } from '~/types'

/** Budgets (5.8). */
export function useBudgets() {
  const api = useApi()
  const items = ref<Budget[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)

  async function fetch() {
    loading.value = true
    error.value = null
    try { items.value = (await api.get<{ data: Budget[] }>('/budgets')).data }
    catch (e: any) { error.value = e.message }
    finally { loading.value = false }
  }

  const save = (payload: Partial<Budget>, id?: number) => (id ? api.put(`/budgets/${id}`, payload) : api.post('/budgets', payload))
  const remove = (id: number) => api.del(`/budgets/${id}`)
  const show = (id: number) => api.get<{ data: Budget }>(`/budgets/${id}`).then(r => r.data)
  const suggest = (categoryId: number | null) => api.get<{ data: { amount: string } }>('/budgets/suggest', categoryId ? { category_id: categoryId } : {}).then(r => r.data.amount)

  return { items, loading, error, fetch, save, remove, show, suggest }
}

/** Couleur de la jauge (BUD-03). */
export function budgetColor(level: string) {
  return level === 'red' ? 'bg-red-600' : level === 'orange' ? 'bg-amber-500' : 'bg-forest-600 dark:bg-leaf'
}
