import type { Paginated, Transaction } from '~/types'

export interface TransactionTotals { income: string, expense: string, balance: string, currency: string }

/** Liste paginée + actions sur les transactions (TRX-01 à 04, TRX-10). */
export function useTransactions() {
  const api = useApi()
  const toast = useToast()
  const data = useDataStore()

  const items = ref<Transaction[]>([])
  const meta = ref<Paginated<Transaction>['meta'] | null>(null)
  const totals = ref<TransactionTotals | null>(null)
  const loading = ref(false)
  const error = ref<string | null>(null)
  /** Ids masqués en attente de suppression définitive (fenêtre « Annuler »). */
  const pendingDeletion = ref<Set<number>>(new Set())

  async function fetch(query: Record<string, any>, append = false) {
    loading.value = true
    error.value = null
    try {
      const res = await api.get<Paginated<Transaction> & { totals: TransactionTotals }>('/transactions', query)
      items.value = append ? [...items.value, ...res.data] : res.data
      meta.value = res.meta
      totals.value = res.totals
    }
    catch (e: any) {
      error.value = e.message
    }
    finally {
      loading.value = false
    }
  }

  const visible = computed(() => items.value.filter(t => !pendingDeletion.value.has(t.id)))

  /** Suppression avec confirmation puis « Annuler » pendant 5 secondes (TRX-04). */
  async function remove(t: Transaction, { confirmFirst = true, onDone }: { confirmFirst?: boolean, onDone?: () => void } = {}) {
    if (confirmFirst) {
      const { confirm } = useConfirm()
      const ok = await confirm({
        title: 'Supprimer cette transaction ?',
        message: t.transfer_id ? 'Les deux mouvements du virement seront supprimés.' : 'Vous pourrez annuler pendant 5 secondes.',
        confirmLabel: 'Supprimer',
        danger: true,
      })
      if (!ok) return
    }
    pendingDeletion.value = new Set([...pendingDeletion.value, t.id])
    let cancelled = false
    const timer = setTimeout(async () => {
      if (cancelled) return
      try {
        await api.del(`/transactions/${t.id}`)
        items.value = items.value.filter(i => i.id !== t.id)
        data.touch()
        onDone?.()
      }
      catch (e: any) {
        toast.error(e.message)
      }
      finally {
        const s = new Set(pendingDeletion.value); s.delete(t.id); pendingDeletion.value = s
      }
    }, 5000)
    toast.success('Transaction supprimée.', {
      label: 'Annuler',
      onClick: () => {
        cancelled = true
        clearTimeout(timer)
        const s = new Set(pendingDeletion.value); s.delete(t.id); pendingDeletion.value = s
        toast.info('Suppression annulée.')
      },
    })
  }

  async function bulk(action: 'delete' | 'categorize', ids: number[], categoryId?: number) {
    const res = await api.post<{ message: string }>('/transactions/bulk', { action, ids, category_id: categoryId })
    toast.success(res.message)
    data.touch()
  }

  return { items, visible, meta, totals, loading, error, fetch, remove, bulk }
}
