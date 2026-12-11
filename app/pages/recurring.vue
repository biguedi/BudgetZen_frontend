<script setup lang="ts">
import type { RecurringTransaction } from '~/types'
import { FREQUENCIES } from '~/utils/constants'

definePageMeta({ middleware: 'auth' })

/** Transactions récurrentes (module 5.7) : liste, total mensuel, pause / reprise. */
const api = useApi()
const data = useDataStore()
const toast = useToast()
const { confirm } = useConfirm()
const { format } = useMoney()
const { formatDate } = useDateFormat()

const items = ref<RecurringTransaction[]>([])
const loading = ref(true)
const error = ref<string | null>(null)
async function load() {
  error.value = null
  try { items.value = (await api.get<{ data: RecurringTransaction[] }>('/recurring-transactions')).data }
  catch (e: any) { error.value = e.message }
  finally { loading.value = false }
}
onMounted(load)
watch(() => data.version, load)

const active = computed(() => items.value.filter(r => r.is_active))
const paused = computed(() => items.value.filter(r => !r.is_active))
const monthlyExpense = computed(() => active.value.filter(r => r.type === 'expense').reduce((s, r) => s + Number(r.monthly_amount), 0))
const monthlyIncome = computed(() => active.value.filter(r => r.type === 'income').reduce((s, r) => s + Number(r.monthly_amount), 0))

const formOpen = ref(false)
const editing = ref<RecurringTransaction | null>(null)
function openForm(r: RecurringTransaction | null = null) { editing.value = r; formOpen.value = true }

async function toggle(r: RecurringTransaction) {
  try {
    await api.put(`/recurring-transactions/${r.id}`, { is_active: !r.is_active })
    toast.success(r.is_active ? 'Récurrence mise en pause.' : 'Récurrence reprise.')
    load()
  }
  catch (e: any) { toast.error(e.message) }
}
async function destroy(r: RecurringTransaction) {
  if (!(await confirm({ title: 'Supprimer cette récurrence ?', message: 'Les transactions déjà générées sont conservées.', confirmLabel: 'Supprimer', danger: true }))) return
  try { await api.del(`/recurring-transactions/${r.id}`); toast.success('Récurrence supprimée.'); load() }
  catch (e: any) { toast.error(e.message) }
}
const label = (r: RecurringTransaction) => r.description || r.category?.name || 'Récurrence'
</script>

<template>
  <div>
    <PageTitle :title="$t('nav.recurring')" subtitle="Loyer, salaire, abonnements… générés automatiquement.">
      <template #actions><BaseButton icon="lucide:plus" @click="openForm()">Nouvelle récurrence</BaseButton></template>
    </PageTitle>

    <ErrorState v-if="error" :message="error" @retry="load" />
    <SkeletonLoader v-else-if="loading" />
    <div v-else-if="!items.length" class="card">
      <EmptyState icon="lucide:repeat" title="Aucune transaction récurrente" description="Automatisez vos dépenses et revenus réguliers : ils seront créés à chaque échéance." action-label="Créer une récurrence" @action="openForm()" />
    </div>
    <template v-else>
      <!-- Total mensuel des charges fixes (REC-05) -->
      <div class="mb-6 grid gap-3 sm:grid-cols-3">
        <div class="card p-4"><p class="text-xs muted">Charges fixes / mois</p><p class="tabular font-display text-xl font-bold text-red-600 dark:text-red-400">{{ format(monthlyExpense) }}</p></div>
        <div class="card p-4"><p class="text-xs muted">Revenus réguliers / mois</p><p class="tabular font-display text-xl font-bold text-forest-700 dark:text-leaf">{{ format(monthlyIncome) }}</p></div>
        <div class="card p-4"><p class="text-xs muted">Reste après charges fixes</p><p class="tabular font-display text-xl font-bold">{{ format(monthlyIncome - monthlyExpense, undefined, { sign: true }) }}</p></div>
      </div>

      <div v-for="group in [{ title: 'Actives', list: active }, { title: 'En pause', list: paused }]" :key="group.title" class="mb-6">
        <template v-if="group.list.length">
          <h2 class="mb-2 text-sm font-semibold muted">{{ group.title }} ({{ group.list.length }})</h2>
          <ul class="card divide-y divide-slate-100 dark:divide-night-line">
            <li v-for="r in group.list" :key="r.id" class="flex flex-wrap items-center gap-3 px-4 py-3 sm:flex-nowrap sm:px-5" :class="{ 'opacity-60': !r.is_active }">
              <CategoryIcon :icon="r.category?.icon || 'lucide:repeat'" :color="r.category?.color" />
              <div class="min-w-0 flex-1">
                <p class="truncate font-semibold">{{ label(r) }}</p>
                <p class="text-xs muted">
                  {{ FREQUENCIES[r.frequency] }} · {{ r.account?.name }}
                  <template v-if="r.is_active"> · prochaine le {{ formatDate(r.next_due_date) }}</template>
                  <template v-if="r.end_date"> · jusqu'au {{ formatDate(r.end_date) }}</template>
                  <Icon v-if="r.remind" name="lucide:bell" class="ml-1 inline size-3" aria-label="Rappel activé" />
                </p>
              </div>
              <AmountDisplay :amount="r.amount" :type="r.type" :currency="r.account?.currency" />
              <div class="flex">
                <BaseButton size="sm" variant="ghost" :icon="r.is_active ? 'lucide:pause' : 'lucide:play'" :aria-label="r.is_active ? `Mettre en pause ${label(r)}` : `Reprendre ${label(r)}`" @click="toggle(r)" />
                <BaseButton size="sm" variant="ghost" icon="lucide:list" :to="`/transactions?search=${encodeURIComponent(r.description || '')}&period=all`" :aria-label="`Transactions générées pour ${label(r)}`" />
                <BaseButton size="sm" variant="ghost" icon="lucide:pencil" :aria-label="`Modifier ${label(r)}`" @click="openForm(r)" />
                <BaseButton size="sm" variant="ghost" icon="lucide:trash-2" class="!text-red-600" :aria-label="`Supprimer ${label(r)}`" @click="destroy(r)" />
              </div>
            </li>
          </ul>
        </template>
      </div>
    </template>

    <RecurringForm v-model:open="formOpen" :item="editing" @saved="load" />
  </div>
</template>
