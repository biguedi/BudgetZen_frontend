<script setup lang="ts">
import type { SavedFilter } from '~/types'
import { PERIOD_PRESETS } from '~/utils/dates'

/** Recherche, filtres combinables et tri (RECH-01 à 05, RECH-07). */
const { filters, update, reset, activeCount } = useFilters()
const data = useDataStore()
const api = useApi()
const toast = useToast()
const route = useRoute()

const expanded = ref(false)
const search = ref(filters.value.search || '')
const debounced = useDebouncedRef(search, 300)
watch(debounced, v => update({ search: v }))
watch(() => filters.value.search, (v) => { if ((v || '') !== search.value) search.value = v || '' })

const categoryOptions = computed(() => {
  const list = filters.value.type === 'income' ? data.categoriesOf('income') : filters.value.type === 'expense' ? data.categoriesOf('expense') : [...data.categoriesOf('expense'), ...data.categoriesOf('income')]
  return list.map(c => ({ value: c.id, label: c.name, color: c.color, depth: c.depth }))
})
const accountOptions = computed(() => data.accounts.map(a => ({ value: a.id, label: a.name + (a.is_archived ? ' (archivé)' : ''), color: a.color })))
const tagOptions = computed(() => data.tags.map(t => ({ value: t.id, label: `#${t.name}`, color: t.color })))

const minAmount = ref(filters.value.min_amount || '')
const maxAmount = ref(filters.value.max_amount || '')
const dMin = useDebouncedRef(minAmount, 500)
const dMax = useDebouncedRef(maxAmount, 500)
watch(dMin, v => update({ min_amount: v }))
watch(dMax, v => update({ max_amount: v }))

// Filtres enregistrés (RECH-07)
const saved = ref<SavedFilter[]>([])
const saveOpen = ref(false)
const saveName = ref('')
async function loadSaved() {
  try { saved.value = (await api.get<{ data: SavedFilter[] }>('/saved-filters')).data }
  catch { /* ignore */ }
}
async function saveCurrent() {
  if (!saveName.value.trim()) return
  try {
    await api.post('/saved-filters', { name: saveName.value.trim(), filters: { ...route.query } })
    toast.success('Filtre enregistré.')
    saveOpen.value = false
    saveName.value = ''
    loadSaved()
  }
  catch (e: any) { toast.error(e.message) }
}
function applySaved(f: SavedFilter) {
  navigateTo({ path: '/transactions', query: f.filters as any })
}
async function removeSaved(f: SavedFilter) {
  await api.del(`/saved-filters/${f.id}`)
  saved.value = saved.value.filter(s => s.id !== f.id)
}
onMounted(loadSaved)

const sortOptions = [
  { value: '-date', label: 'Date (récentes)' },
  { value: 'date', label: 'Date (anciennes)' },
  { value: '-amount', label: 'Montant (décroissant)' },
  { value: 'amount', label: 'Montant (croissant)' },
  { value: 'category', label: 'Catégorie (A → Z)' },
  { value: '-category', label: 'Catégorie (Z → A)' },
]
</script>

<template>
  <div class="space-y-3">
    <div class="flex flex-col gap-2 sm:flex-row sm:items-center">
      <div class="relative flex-1">
        <label for="tx-search" class="sr-only">Rechercher dans la description, la note et le lieu</label>
        <Icon name="lucide:search" class="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
        <input id="tx-search" v-model="search" type="search" class="field pl-9" placeholder="Rechercher (description, note, lieu)…">
      </div>
      <div class="grid grid-cols-2 gap-2 sm:flex">
        <BaseSelect :model-value="filters.period" label="Période" sr-only-label :options="PERIOD_PRESETS" class="sm:w-48" @update:model-value="update({ period: $event })" />
        <BaseButton variant="secondary" :icon="expanded ? 'lucide:filter-x' : 'lucide:sliders-horizontal'" :aria-expanded="expanded" @click="expanded = !expanded">
          Filtres<span v-if="activeCount" class="rounded-full bg-forest-600 px-1.5 text-xs text-white dark:bg-leaf dark:text-plum">{{ activeCount }}</span>
        </BaseButton>
      </div>
    </div>

    <div v-if="filters.period === 'custom'" class="grid grid-cols-2 gap-2 sm:max-w-md">
      <BaseInput :model-value="filters.from" type="date" label="Du" @update:model-value="update({ period: 'custom', from: $event as string })" />
      <BaseInput :model-value="filters.to" type="date" label="Au" @update:model-value="update({ period: 'custom', to: $event as string })" />
    </div>

    <div v-if="expanded" class="card animate-fade-up grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-4">
      <BaseSelect
        :model-value="filters.type || ''"
        label="Type"
        :options="[{ value: '', label: 'Tous les types' }, { value: 'expense', label: 'Dépenses' }, { value: 'income', label: 'Revenus' }, { value: 'transfer', label: 'Virements' }]"
        @update:model-value="update({ type: $event })"
      />
      <div><span class="label">Catégories</span><MultiSelect :model-value="filters.category_ids" label="Toutes" icon="lucide:shapes" :options="categoryOptions" @update:model-value="update({ category_ids: $event })" /></div>
      <div><span class="label">Comptes</span><MultiSelect :model-value="filters.account_ids" label="Tous" icon="lucide:wallet" :options="accountOptions" @update:model-value="update({ account_ids: $event })" /></div>
      <div><span class="label">Étiquettes</span><MultiSelect :model-value="filters.tag_ids" label="Toutes" icon="lucide:tag" :options="tagOptions" @update:model-value="update({ tag_ids: $event })" /></div>
      <BaseInput v-model="minAmount" label="Montant minimum" inputmode="decimal" placeholder="0" />
      <BaseInput v-model="maxAmount" label="Montant maximum" inputmode="decimal" placeholder="∞" />
      <BaseSelect :model-value="filters.sort" label="Trier par" :options="sortOptions" @update:model-value="update({ sort: $event })" />
      <div class="flex items-end gap-2">
        <BaseButton variant="ghost" icon="lucide:rotate-ccw" @click="reset(); minAmount = ''; maxAmount = ''">Réinitialiser</BaseButton>
        <BaseButton variant="soft" icon="lucide:bookmark-plus" @click="saveOpen = true">Enregistrer</BaseButton>
      </div>
    </div>

    <div v-if="saved.length" class="flex flex-wrap items-center gap-1.5">
      <span class="text-xs muted">Filtres enregistrés :</span>
      <span v-for="f in saved" :key="f.id" class="chip bg-white ring-1 ring-slate-200 dark:bg-night-card dark:ring-night-line">
        <button type="button" class="hover:underline" @click="applySaved(f)"><Icon name="lucide:bookmark" class="mr-1 inline size-3" aria-hidden="true" />{{ f.name }}</button>
        <button type="button" class="ml-1 text-slate-400 hover:text-red-600" :aria-label="`Supprimer le filtre ${f.name}`" @click="removeSaved(f)"><Icon name="lucide:x" class="size-3" /></button>
      </span>
    </div>

    <BaseModal v-model:open="saveOpen" title="Enregistrer ce filtre" size="sm">
      <form id="save-filter" @submit.prevent="saveCurrent">
        <BaseInput v-model="saveName" label="Nom du filtre" placeholder="Ex. Restaurants du trimestre" maxlength="100" autofocus />
      </form>
      <template #footer>
        <BaseButton variant="secondary" @click="saveOpen = false">Annuler</BaseButton>
        <BaseButton type="submit" form="save-filter">Enregistrer</BaseButton>
      </template>
    </BaseModal>
  </div>
</template>
