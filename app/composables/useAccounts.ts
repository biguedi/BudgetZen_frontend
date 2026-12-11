/** Comptes (5.3) via le store partagé. */
export function useAccounts() {
  const store = useDataStore()
  const api = useApi()
  const toast = useToast()

  async function save(payload: Record<string, any>, id?: number) {
    const res = id ? await api.put(`/accounts/${id}`, payload) : await api.post('/accounts', payload)
    await store.fetchAccounts()
    store.touch()
    return res
  }

  async function transfer(payload: Record<string, any>) {
    const res = await api.post('/transfers', payload)
    store.touch()
    toast.success('Virement enregistré.')
    return res
  }

  return {
    accounts: computed(() => store.accounts),
    active: computed(() => store.activeAccounts),
    total: computed(() => store.totalBalance),
    fetch: store.fetchAccounts,
    save,
    transfer,
    remove: (id: number, force = false) => api.del(`/accounts/${id}${force ? '?force=1' : ''}`),
  }
}
