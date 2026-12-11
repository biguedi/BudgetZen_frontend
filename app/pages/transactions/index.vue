<script setup lang="ts">
definePageMeta({ middleware: 'auth' })

/** Liste des transactions : filtres, recherche, totaux, sélection multiple (TRX-02, RECH-*, TRX-10). */
const route = useRoute()
const router = useRouter()
const ui = useUiStore()
const data = useDataStore()
const api = useApi()
const toast = useToast()
const { confirm } = useConfirm()
const { format } = useMoney()
const { apiQuery, update, activeCount, reset } = useFilters()
const { visible, meta, totals, loading, error, fetch, remove, bulk } = useTransactions()

const load = (append = false) => fetch(apiQuery.value, append)
watch(apiQuery, () => load(), { deep: true })
watch(() => data.version, () => load())
onMounted(async () => {
  await data.ensure()
  load()
  if (route.query.new) {
    ui.openNewTransaction(route.query.new === 'income' ? 'income' : 'expense')
    const q = { ...route.query }; delete q.new
    router.replace({ query: q })
  }
})

// Sélection multiple (TRX-10)
const selecting = ref(false)
const selected = ref<Set<number>>(new Set())
function toggle(id: number) {
  const s = new Set(selected.value)
  s.has(id) ? s.delete(id) : s.add(id)
  selected.value = s
}
function selectAll() {
  selected.value = selected.value.size === visible.value.length ? new Set() : new Set(visible.value.map(t => t.id))
}
function stopSelecting() { selecting.value = false; selected.value = new Set() }

async function bulkDelete() {
  const ok = await confirm({ title: `Supprimer ${selected.value.size} transaction(s) ?`, message: 'Cette action est définitive.', confirmLabel: 'Supprimer', danger: true })
  if (!ok) return
  try { await bulk('delete', [...selected.value]); stopSelecting() }
  catch (e: any) { toast.error(e.message) }
}
const categorizeOpen = ref(false)
const bulkCategory = ref<number | null>(null)
const bulkType = ref<'expense' | 'income'>('expense')
async function bulkCategorize() {
  if (!bulkCategory.value) return
  try { await bulk('categorize', [...selected.value], bulkCategory.value); categorizeOpen.value = false; stopSelecting() }
  catch (e: any) { toast.error(e.message) }
}

// Export de la vue filtrée (EXP-01, EXP-02)
const exporting = ref<string | null>(null)
async function exportAs(fmt: 'csv' | 'xlsx') {
  exporting.value = fmt
  try {
    const q = { ...apiQuery.value, format: fmt }
    delete (q as any).page
    await api.download('/exports/transactions', q, `transactions.${fmt}`)
  }
  catch (e: any) { toast.error(e.message) }
  finally { exporting.value = null }
}

const page = computed(() => meta.value?.current_page ?? 1)
const lastPage = computed(() => meta.value?.last_page ?? 1)
const goPage = (p: number) => { update({ page: p }, false); window.scrollTo({ top: 0, behavior: 'smooth' }) }
</script>

<template>
  <div>
    <PageTitle :title="$t('nav.transactions')" :subtitle="meta ? `${meta.total} transaction(s)` : undefined">
      <template #actions>
        <BaseButton variant="secondary" icon="lucide:download" :loading="exporting === 'csv'" @click="exportAs('csv')">CSV</BaseButton>
        <BaseButton variant="secondary" icon="lucide:file-spreadsheet" :loading="exporting === 'xlsx'" class="hidden sm:inline-flex" @click="exportAs('xlsx')">Excel</BaseButton>
        <BaseButton variant="secondary" :icon="selecting ? 'lucide:x' : 'lucide:list-checks'" @click="selecting ? stopSelecting() : (selecting = true)">{{ selecting ? 'Terminer' : 'Sélectionner' }}</BaseButton>
        <BaseButton icon="lucide:plus" @click="ui.openNewTransaction()">Ajouter</BaseButton>
      </template>
    </PageTitle>

    <FilterBar class="mb-4" />

    <!-- Totaux de la vue filtrée (RECH-06) -->
    <div v-if="totals" class="mb-4 grid grid-cols-3 gap-3">
      <div class="card p-3 sm:p-4"><p class="text-xs muted">Revenus</p><p class="tabular font-display text-base font-bold text-forest-700 sm:text-lg dark:text-leaf">{{ format(totals.income, totals.currency) }}</p></div>
      <div class="card p-3 sm:p-4"><p class="text-xs muted">Dépenses</p><p class="tabular font-display text-base font-bold text-red-600 sm:text-lg dark:text-red-400">{{ format(totals.expense, totals.currency) }}</p></div>
      <div class="card p-3 sm:p-4"><p class="text-xs muted">Solde</p><p class="tabular font-display text-base font-bold sm:text-lg">{{ format(totals.balance, totals.currency, { sign: true }) }}</p></div>
    </div>

    <!-- Barre d'actions groupées -->
    <div v-if="selecting" class="card sticky top-16 z-20 mb-4 flex flex-wrap items-center gap-2 p-3">
      <button type="button" class="text-sm link" @click="selectAll">{{ selected.size === visible.length && visible.length ? 'Tout désélectionner' : 'Tout sélectionner' }}</button>
      <span class="text-sm muted">{{ selected.size }} sélectionnée(s)</span>
      <div class="ml-auto flex gap-2">
        <BaseButton size="sm" variant="secondary" icon="lucide:tag" :disabled="!selected.size" @click="categorizeOpen = true">Catégoriser</BaseButton>
        <BaseButton size="sm" variant="danger" icon="lucide:trash-2" :disabled="!selected.size" @click="bulkDelete">Supprimer</BaseButton>
      </div>
    </div>

    <ErrorState v-if="error" :message="error" @retry="load()" />
    <SkeletonLoader v-else-if="loading && !visible.length" :lines="8" />
    <div v-else-if="!visible.length" class="card">
      <EmptyState v-if="activeCount" icon="lucide:search-x" title="Aucun résultat" description="Aucune transaction ne correspond à ces filtres." action-label="Réinitialiser les filtres" @action="reset" />
      <EmptyState v-else icon="lucide:receipt" title="Aucune transaction sur cette période" description="Ajoutez votre première dépense ou importez un relevé bancaire." action-label="Ajouter une transaction" @action="ui.openNewTransaction()" />
    </div>
    <div v-else :class="{ 'opacity-60 transition-opacity': loading }">
      <TransactionList
        :transactions="visible"
        :selectable="selecting"
        :selected="selected"
        group-by-day
        @toggle="toggle"
        @edit="ui.openEditTransaction"
        @duplicate="ui.openDuplicateTransaction"
        @remove="t => remove(t)"
      />

      <nav v-if="lastPage > 1" class="mt-6 flex items-center justify-center gap-2" aria-label="Pagination">
        <BaseButton size="sm" variant="secondary" icon="lucide:chevron-left" :disabled="page <= 1" aria-label="Page précédente" @click="goPage(page - 1)" />
        <span class="tabular text-sm muted">Page {{ page }} / {{ lastPage }}</span>
        <BaseButton size="sm" variant="secondary" icon="lucide:chevron-right" :disabled="page >= lastPage" aria-label="Page suivante" @click="goPage(page + 1)" />
      </nav>
    </div>

    <BaseModal v-model:open="categorizeOpen" title="Changer la catégorie" size="sm">
      <div class="space-y-4">
        <BaseTabs v-model="bulkType" :tabs="[{ value: 'expense', label: 'Dépense' }, { value: 'income', label: 'Revenu' }]" />
        <CategoryPicker v-model="bulkCategory" :type="bulkType" label="Nouvelle catégorie" />
        <p class="text-xs muted">Seules les transactions du même type que la catégorie seront modifiées.</p>
      </div>
      <template #footer>
        <BaseButton variant="secondary" @click="categorizeOpen = false">Annuler</BaseButton>
        <BaseButton :disabled="!bulkCategory" @click="bulkCategorize">Appliquer</BaseButton>
      </template>
    </BaseModal>
  </div>
</template>
