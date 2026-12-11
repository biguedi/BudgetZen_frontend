<script setup lang="ts">
import type { Budget } from '~/types'
import { BUDGET_PERIODS } from '~/utils/constants'

definePageMeta({ middleware: 'auth' })

/** Budgets (module 5.8) : jauges colorées, reste par jour, historique (BUD-06). */
const { items, loading, error, fetch, remove, show } = useBudgets()
const data = useDataStore()
const toast = useToast()
const { confirm } = useConfirm()
const { format } = useMoney()
const { formatDate } = useDateFormat()

onMounted(fetch)
watch(() => data.version, fetch)

const formOpen = ref(false)
const editing = ref<Budget | null>(null)
function openForm(b: Budget | null = null) { editing.value = b; formOpen.value = true }

const totals = computed(() => {
  const monthly = items.value.filter(b => b.period === 'monthly' && b.category_id && b.status)
  return {
    limit: monthly.reduce((s, b) => s + b.status!.limit, 0),
    spent: monthly.reduce((s, b) => s + b.status!.spent, 0),
    over: items.value.filter(b => b.status?.level === 'red').length,
  }
})

async function destroy(b: Budget) {
  if (!(await confirm({ title: 'Supprimer ce budget ?', message: 'Vos transactions ne sont pas modifiées.', confirmLabel: 'Supprimer', danger: true }))) return
  try { await remove(b.id); toast.success('Budget supprimé.'); fetch() }
  catch (e: any) { toast.error(e.message) }
}

// Historique (BUD-06)
const history = ref<Budget | null>(null)
const historyLoading = ref(false)
async function openHistory(b: Budget) {
  history.value = b
  historyLoading.value = true
  try { history.value = await show(b.id) }
  catch (e: any) { toast.error(e.message) }
  finally { historyLoading.value = false }
}
const historyLabels = computed(() => (history.value?.history ?? []).map(h => formatDate(h.period_start, history.value?.period === 'yearly' ? 'yyyy' : history.value?.period === 'weekly' ? 'd MMM' : 'MMM yy')))
const name = (b: Budget) => b.category?.name ?? 'Budget global'
</script>

<template>
  <div>
    <PageTitle :title="$t('nav.budgets')" subtitle="Fixez des limites et suivez-les en temps réel.">
      <template #actions><BaseButton icon="lucide:plus" @click="openForm()">Nouveau budget</BaseButton></template>
    </PageTitle>

    <ErrorState v-if="error" :message="error" @retry="fetch" />
    <SkeletonLoader v-else-if="loading && !items.length" variant="cards" />
    <div v-else-if="!items.length" class="card">
      <EmptyState icon="lucide:target" title="Aucun budget" description="Définissez un plafond par catégorie ou un budget global pour être alerté avant de le dépasser." action-label="Créer mon premier budget" @action="openForm()" />
    </div>
    <template v-else>
      <div v-if="totals.limit" class="mb-6 grid gap-3 sm:grid-cols-3">
        <div class="card p-4"><p class="text-xs muted">Budgets mensuels</p><p class="tabular font-display text-xl font-bold">{{ format(totals.limit) }}</p></div>
        <div class="card p-4"><p class="text-xs muted">Déjà dépensé</p><p class="tabular font-display text-xl font-bold">{{ format(totals.spent) }}</p></div>
        <div class="card p-4"><p class="text-xs muted">Budgets dépassés</p><p class="font-display text-xl font-bold" :class="totals.over ? 'text-red-600' : 'text-forest-700 dark:text-leaf'">{{ totals.over }}</p></div>
      </div>

      <div class="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        <article v-for="b in items" :key="b.id" class="card flex flex-col p-5">
          <div class="mb-4 flex items-start gap-3">
            <CategoryIcon :icon="b.category?.icon || 'lucide:wallet'" :color="b.category?.color || '#250A45'" />
            <div class="min-w-0 flex-1">
              <h3 class="truncate font-semibold">{{ name(b) }}</h3>
              <p class="text-xs muted">{{ BUDGET_PERIODS[b.period] }} · {{ format(b.amount) }}<span v-if="b.rollover"> · report activé</span></p>
            </div>
            <BaseBadge v-if="b.status?.level === 'red'" color="red" icon="lucide:triangle-alert">Dépassé</BaseBadge>
            <BaseBadge v-else-if="b.status?.level === 'orange'" color="amber">Attention</BaseBadge>
          </div>
          <BudgetProgress v-if="b.status" :status="b.status" />
          <div class="mt-auto flex flex-wrap gap-1 border-t border-slate-100 pt-3 dark:border-night-line" :class="b.status ? 'mt-4' : ''">
            <BaseButton size="sm" variant="ghost" icon="lucide:list" :to="`/transactions?type=expense&period=custom&from=${b.status?.period_start}&to=${b.status?.period_end}${b.category_id ? `&category_ids=${b.category_id}` : ''}`">Dépenses</BaseButton>
            <BaseButton size="sm" variant="ghost" icon="lucide:chart-column" @click="openHistory(b)">Historique</BaseButton>
            <BaseButton size="sm" variant="ghost" icon="lucide:pencil" :aria-label="`Modifier ${name(b)}`" @click="openForm(b)" />
            <BaseButton size="sm" variant="ghost" icon="lucide:trash-2" class="!text-red-600" :aria-label="`Supprimer ${name(b)}`" @click="destroy(b)" />
          </div>
        </article>
      </div>
    </template>

    <BudgetForm v-model:open="formOpen" :budget="editing" @saved="fetch" />

    <BaseModal :open="!!history" :title="history ? `Historique — ${name(history)}` : ''" size="lg" @update:open="v => { if (!v) history = null }">
      <SkeletonLoader v-if="historyLoading" variant="block" />
      <template v-else-if="history?.history?.length">
        <LazyBarChart :labels="historyLabels" :datasets="[{ label: 'Budget', data: history.history.map(h => h.budget), color: '#A2DB91' }, { label: 'Dépensé', data: history.history.map(h => h.spent), color: '#B095CF' }]" :height="260" aria-label="Budget et dépenses des périodes précédentes" />
        <table class="mt-4 w-full text-sm">
          <caption class="sr-only">Détail par période</caption>
          <thead><tr class="text-left text-xs muted"><th class="py-1 font-medium">Période</th><th class="text-right font-medium">Budget</th><th class="text-right font-medium">Dépensé</th><th class="text-right font-medium">Écart</th></tr></thead>
          <tbody class="divide-y divide-slate-100 dark:divide-night-line">
            <tr v-for="h in history.history" :key="h.period_start">
              <td class="py-2">{{ formatDate(h.period_start) }} – {{ formatDate(h.period_end) }}</td>
              <td class="tabular text-right">{{ format(h.budget) }}</td>
              <td class="tabular text-right">{{ format(h.spent) }}</td>
              <td class="tabular text-right font-semibold" :class="h.spent > h.budget ? 'text-red-600' : 'text-forest-700 dark:text-leaf'">{{ format(h.budget - h.spent, undefined, { sign: true }) }}</td>
            </tr>
          </tbody>
        </table>
      </template>
      <p v-else class="text-sm muted">Pas encore d'historique pour ce budget.</p>
    </BaseModal>
  </div>
</template>
