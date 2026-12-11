/** Catégories (5.5) via le store partagé. */
export function useCategories() {
  const store = useDataStore()
  const api = useApi()

  async function save(payload: Record<string, any>, id?: number) {
    const res = id ? await api.put(`/categories/${id}`, payload) : await api.post('/categories', payload)
    await store.fetchCategories()
    store.touch()
    return res
  }

  async function remove(id: number, replaceWith?: number) {
    await api.del(`/categories/${id}`, replaceWith ? { replace_with: replaceWith } : undefined)
    await store.fetchCategories()
    store.touch()
  }

  async function reorder(ids: number[]) {
    await api.post('/categories/reorder', { ids })
    await store.fetchCategories()
  }

  return {
    categories: computed(() => store.categories),
    of: store.categoriesOf,
    byId: computed(() => store.categoryById),
    fetch: store.fetchCategories,
    save,
    remove,
    reorder,
  }
}
