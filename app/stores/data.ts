import { acceptHMRUpdate, defineStore } from 'pinia'
import type { Account, Category, Tag } from '~/types'

/** Données de référence partagées : comptes, catégories, étiquettes. */
export const useDataStore = defineStore('data', () => {
  const api = useApi()
  const accounts = ref<Account[]>([])
  const categories = ref<Category[]>([])
  const tags = ref<Tag[]>([])
  const totalBalance = ref('0')
  const loaded = reactive({ accounts: false, categories: false, tags: false })
  /** Incrémenté à chaque modification de données : les pages le surveillent pour se rafraîchir. */
  const version = ref(0)

  async function fetchAccounts(includeArchived = true) {
    const res = await api.get<{ data: Account[], meta: { total_balance: string } }>('/accounts', { include_archived: includeArchived ? 1 : 0 })
    accounts.value = res.data
    totalBalance.value = res.meta.total_balance
    loaded.accounts = true
  }

  async function fetchCategories() {
    const res = await api.get<{ data: Category[] }>('/categories')
    categories.value = res.data
    loaded.categories = true
  }

  async function fetchTags() {
    const res = await api.get<{ data: Tag[] }>('/tags')
    tags.value = res.data
    loaded.tags = true
  }

  let pending: Promise<unknown> | null = null
  /** Charge les données manquantes ; les appels simultanés partagent la même requête. */
  async function ensure() {
    if (loaded.accounts && loaded.categories && loaded.tags) return
    pending ??= Promise.all([
      loaded.accounts ? null : fetchAccounts(),
      loaded.categories ? null : fetchCategories(),
      loaded.tags ? null : fetchTags(),
    ]).finally(() => { pending = null })
    await pending
  }

  async function refreshAll() {
    await Promise.all([fetchAccounts(), fetchCategories(), fetchTags()])
  }

  function touch() {
    version.value++
    fetchAccounts().catch(() => {})
  }

  function reset() {
    accounts.value = []
    categories.value = []
    tags.value = []
    loaded.accounts = loaded.categories = loaded.tags = false
  }

  const activeAccounts = computed(() => accounts.value.filter(a => !a.is_archived))
  const categoryById = computed(() => new Map(categories.value.map(c => [c.id, c])))
  const accountById = computed(() => new Map(accounts.value.map(a => [a.id, a])))

  /** Catégories d'un type, triées avec les sous-catégories sous leur parent. */
  function categoriesOf(type: 'expense' | 'income') {
    const list = categories.value.filter(c => c.type === type)
    const roots = list.filter(c => !c.parent_id).sort((a, b) => a.position - b.position)
    const out: (Category & { depth: number })[] = []
    for (const r of roots) {
      out.push({ ...r, depth: 0 })
      list.filter(c => c.parent_id === r.id).sort((a, b) => a.position - b.position).forEach(c => out.push({ ...c, depth: 1 }))
    }
    return out
  }

  return {
    accounts, categories, tags, totalBalance, loaded, version,
    fetchAccounts, fetchCategories, fetchTags, ensure, refreshAll, touch, reset,
    activeAccounts, categoryById, accountById, categoriesOf,
  }
})

// Rechargement à chaud : les modifications du store s'appliquent sans recharger la page.
if (import.meta.hot) import.meta.hot.accept(acceptHMRUpdate(useDataStore, import.meta.hot))
