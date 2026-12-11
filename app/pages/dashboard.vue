<script setup lang="ts">
import type { Dashboard, DashboardWidget } from '~/types'
import { WIDGET_LABELS } from '~/utils/constants'
import { monthLabel } from '~/utils/dates'

definePageMeta({ middleware: 'auth' })

/** Tableau de bord (module 5.10). */
const stats = useStats()
const data = useDataStore()
const ui = useUiStore()
const api = useApi()
const user = useCurrentUser()
const toast = useToast()
const { format } = useMoney()
const { formatDate } = useDateFormat()

const month = ref('')
const dash = ref<Dashboard | null>(null)
const loading = ref(true)
const error = ref<string | null>(null)

async function load() {
  loading.value = !dash.value
  error.value = null
  try {
    dash.value = await stats.dashboard(month.value || undefined)
    if (!month.value) month.value = dash.value.month
  }
  catch (e: any) { error.value = e.message }
  finally { loading.value = false }
}
watch(month, (m, old) => { if (old) load() })
watch(() => data.version, load)
onMounted(load)

// Widgets personnalisables (DASH-09)
const editing = ref(false)
const widgets = ref<DashboardWidget[]>([])
watch(user, (u) => { if (u && !editing.value) widgets.value = [...u.dashboard_widgets] }, { immediate: true })
const visible = (id: string) => widgets.value.find(w => w.id === id)?.visible !== false
const order = (id: string) => widgets.value.findIndex(w => w.id === id)
function move(i: number, d: number) {
  const j = i + d
  if (j < 0 || j >= widgets.value.length) return
  const w = [...widgets.value]
  ;[w[i], w[j]] = [w[j]!, w[i]!]
  widgets.value = w
}
async function saveWidgets() {
  try {
    const res = await api.put<{ data: any }>('/user/profile', { dashboard_widgets: widgets.value })
    user.value = res.data
    editing.value = false
    toast.success('Tableau de bord personnalisé.')
  }
  catch (e: any) { toast.error(e.message) }
}

const doughnutItems = computed(() => (dash.value?.by_category ?? []).map(c => ({ label: c.name, value: c.total, color: c.color, id: c.category_id })))
function openCategory(id: number | null | undefined) {
  if (!dash.value) return
  const q: Record<string, string> = { period: 'custom', from: dash.value.period.from, to: dash.value.period.to, type: 'expense' }
  if (id) q.category_ids = String(id)
  navigateTo({ path: '/transactions', query: q })
}
const evolutionLabels = computed(() => (dash.value?.evolution ?? []).map(m => monthLabel(m.month, user.value?.locale, true)))
const greeting = computed(() => {
  const h = new Date().getHours()
  return `${h < 18 ? 'Bonjour' : 'Bonsoir'} ${user.value?.name?.split(' ')[0] ?? ''}`
})
const insightStyle: Record<string, string> = {
  warning: 'bg-amber-50 text-amber-800 dark:bg-amber-500/10 dark:text-amber-200',
  success: 'bg-forest-50 text-forest-800 dark:bg-leaf/10 dark:text-leaf',
  info: 'bg-plum-50 text-plum-800 dark:bg-lavender/10 dark:text-lavender',
}
</script>

<template>
  <div>
    <PageTitle :title="$t('nav.dashboard')">
      <template #subtitle>{{ greeting }} <WaveHand /> Voici votre situation financière.</template>
      <template #actions>
        <PeriodSelector v-if="month" v-model="month" />
        <BaseButton variant="secondary" icon="lucide:arrow-left-right" class="hidden sm:inline-flex" @click="ui.transferOpen = true">Virement</BaseButton>
        <BaseButton variant="ghost" :icon="editing ? 'lucide:x' : 'lucide:layout-panel-left'" :aria-label="editing ? 'Fermer la personnalisation' : 'Personnaliser le tableau de bord'" @click="editing = !editing; widgets = [...(user?.dashboard_widgets ?? [])]" />
      </template>
    </PageTitle>

    <!-- Personnalisation des widgets -->
    <div v-if="editing" class="card animate-fade-up mb-6 p-5">
      <h2 class="font-bold">Personnaliser le tableau de bord</h2>
      <p class="text-sm muted">Affichez, masquez et réordonnez les blocs.</p>
      <ul class="mt-4 divide-y divide-slate-100 dark:divide-night-line">
        <li v-for="(w, i) in widgets" :key="w.id" class="flex items-center gap-3 py-2">
          <input :id="`w-${w.id}`" v-model="w.visible" type="checkbox" class="size-4 accent-forest-600">
          <label :for="`w-${w.id}`" class="flex-1 text-sm">{{ WIDGET_LABELS[w.id] || w.id }}</label>
          <button type="button" class="grid size-8 place-items-center rounded hover:bg-slate-100 disabled:opacity-30 dark:hover:bg-night-line" :disabled="i === 0" :aria-label="`Monter ${WIDGET_LABELS[w.id]}`" @click="move(i, -1)"><Icon name="lucide:arrow-up" class="size-4" /></button>
          <button type="button" class="grid size-8 place-items-center rounded hover:bg-slate-100 disabled:opacity-30 dark:hover:bg-night-line" :disabled="i === widgets.length - 1" :aria-label="`Descendre ${WIDGET_LABELS[w.id]}`" @click="move(i, 1)"><Icon name="lucide:arrow-down" class="size-4" /></button>
        </li>
      </ul>
      <div class="mt-4 flex justify-end gap-2">
        <BaseButton variant="secondary" @click="editing = false">Annuler</BaseButton>
        <BaseButton @click="saveWidgets">Enregistrer</BaseButton>
      </div>
    </div>

    <ErrorState v-if="error && !dash" :message="error" @retry="load" />
    <div v-else-if="loading" class="space-y-6">
      <div class="grid grid-cols-2 gap-4 lg:grid-cols-4"><div v-for="i in 4" :key="i" class="h-32 animate-pulse rounded-xl bg-slate-200 dark:bg-night-line" /></div>
      <SkeletonLoader variant="block" />
    </div>

    <div v-else-if="dash" class="grid gap-6 lg:grid-cols-6">
      <!-- Chiffres clés (DASH-01, 02) -->
      <section v-if="visible('kpis')" class="grid grid-cols-2 gap-3 sm:gap-4 lg:col-span-6 lg:grid-cols-4" :style="{ order: order('kpis') }" aria-label="Chiffres clés">
        <StatCard :label="$t('dashboard.balance')" :value="dash.kpis.balance.value" :change="dash.kpis.balance.change" icon="lucide:wallet" tone="plum" />
        <StatCard :label="$t('dashboard.expenses')" :value="dash.kpis.expense.value" :change="dash.kpis.expense.change" icon="lucide:arrow-up-right" tone="red" invert-change />
        <StatCard :label="$t('dashboard.income')" :value="dash.kpis.income.value" :change="dash.kpis.income.change" icon="lucide:arrow-down-left" tone="emerald" />
        <StatCard :label="$t('dashboard.savings')" :value="dash.kpis.savings.value" :change="dash.kpis.savings.change" icon="lucide:piggy-bank" tone="teal" />
      </section>

      <!-- Analyses automatiques (STAT-07) -->
      <section v-if="visible('insights') && dash.insights.length" class="lg:col-span-6" :style="{ order: order('insights') }" :aria-label="$t('dashboard.insights')">
        <div class="scrollbar-thin -mx-1 flex gap-3 overflow-x-auto px-1 pb-1">
          <div v-for="(ins, i) in dash.insights" :key="i" class="flex min-w-64 flex-1 items-start gap-2.5 rounded-xl p-3.5 text-sm" :class="insightStyle[ins.type]">
            <Icon :name="ins.icon" class="mt-0.5 size-4.5 shrink-0" aria-hidden="true" />
            <p>{{ ins.text }}</p>
          </div>
        </div>
      </section>

      <!-- Répartition par catégorie (DASH-03) -->
      <BaseCard v-if="visible('categories')" :title="$t('dashboard.by_category')" :subtitle="monthLabel(dash.month, user?.locale)" class="lg:col-span-3" :style="{ order: order('categories') }">
        <EmptyState v-if="!dash.by_category.length" icon="lucide:chart-pie" title="Aucune dépense ce mois-ci" description="Ajoutez votre première dépense pour voir la répartition." action-label="Ajouter une dépense" @action="ui.openNewTransaction()" />
        <div v-else class="grid items-center gap-6 sm:grid-cols-[200px_minmax(0,1fr)] lg:grid-cols-1 xl:grid-cols-[200px_minmax(0,1fr)]">
          <LazyDoughnutChart :items="doughnutItems" :center-label="'Total'" :center-value="format(dash.kpis.expense.value)" aria-label="Répartition des dépenses par catégorie" @select="openCategory" />
          <ul class="space-y-1">
            <li v-for="c in dash.by_category.slice(0, 6)" :key="c.name">
              <button type="button" class="flex w-full items-center gap-2.5 rounded-lg px-2 py-1.5 text-left text-sm hover:bg-slate-50 dark:hover:bg-night-line/50" @click="openCategory(c.category_id)">
                <span class="size-2.5 shrink-0 rounded-full" :style="{ backgroundColor: c.color }" aria-hidden="true" />
                <span class="min-w-0 flex-1"><span class="block truncate">{{ c.name }}</span><span class="tabular block text-xs muted">{{ c.percent.toLocaleString('fr-FR') }} %</span></span>
                <span class="tabular shrink-0 text-right font-semibold">{{ format(c.total) }}</span>
              </button>
            </li>
          </ul>
        </div>
      </BaseCard>

      <!-- Évolution sur 12 mois (DASH-04) -->
      <BaseCard v-if="visible('evolution')" :title="$t('dashboard.evolution')" class="lg:col-span-3" :style="{ order: order('evolution') }">
        <LazyBarChart :labels="evolutionLabels" :datasets="[{ label: 'Revenus', data: dash.evolution.map(m => m.income), color: '#A2DB91' }, { label: 'Dépenses', data: dash.evolution.map(m => m.expense), color: '#B095CF' }]" :height="240" aria-label="Revenus et dépenses des 12 derniers mois" />
      </BaseCard>

      <!-- Dernières transactions (DASH-05) -->
      <BaseCard v-if="visible('recent')" :title="$t('dashboard.recent')" :padded="false" class="lg:col-span-4" :style="{ order: order('recent') }">
        <template #actions><NuxtLink to="/transactions" class="text-sm link">Tout voir →</NuxtLink></template>
        <div class="pb-2 pt-2">
          <EmptyState v-if="!dash.recent_transactions.length" icon="lucide:receipt" title="Ajoutez votre première dépense" description="Elle apparaîtra ici avec vos dernières opérations." action-label="Nouvelle transaction" @action="ui.openNewTransaction()" />
          <div v-else class="divide-y divide-slate-100 dark:divide-night-line/60">
            <TransactionItem v-for="t in dash.recent_transactions" :key="t.id" :transaction="t" compact />
          </div>
        </div>
      </BaseCard>

      <div class="space-y-6 lg:col-span-2" :style="{ order: Math.min(order('budgets'), order('upcoming')) }">
        <!-- État des budgets (DASH-06) -->
        <BaseCard v-if="visible('budgets')" :title="$t('dashboard.budgets')">
          <template #actions><NuxtLink to="/budgets" class="text-sm link">Gérer →</NuxtLink></template>
          <p v-if="!dash.budgets.length" class="text-sm muted">Aucun budget. <NuxtLink to="/budgets" class="link">Créer un budget</NuxtLink></p>
          <ul v-else class="space-y-4">
            <li v-for="b in dash.budgets" :key="b.id">
              <p class="mb-1 flex items-center gap-2 text-sm font-semibold"><Icon :name="b.icon" class="size-4" :style="{ color: b.color }" aria-hidden="true" />{{ b.name }}</p>
              <BudgetProgress :status="b.status" compact />
            </li>
          </ul>
        </BaseCard>

        <!-- Prochaines échéances (DASH-07) -->
        <BaseCard v-if="visible('upcoming')" :title="$t('dashboard.upcoming')" subtitle="7 prochains jours">
          <p v-if="!dash.upcoming.length" class="text-sm muted">Aucune échéance prévue.</p>
          <ul v-else class="space-y-3">
            <li v-for="(u, i) in dash.upcoming" :key="i" class="flex items-center gap-3">
              <CategoryIcon :icon="u.recurring.category?.icon || 'lucide:repeat'" :color="u.recurring.category?.color" size="sm" />
              <div class="min-w-0 flex-1">
                <p class="truncate text-sm font-semibold">{{ u.recurring.description || u.recurring.category?.name }}</p>
                <p class="text-xs muted">{{ formatDate(u.date, 'EEEE d MMM') }}</p>
              </div>
              <AmountDisplay :amount="u.recurring.amount" :type="u.recurring.type" :currency="u.recurring.account?.currency" size="sm" />
            </li>
          </ul>
        </BaseCard>
      </div>
    </div>
  </div>
</template>
