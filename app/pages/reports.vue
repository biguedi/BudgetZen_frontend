<script setup lang="ts">
import { eachDayOfInterval, endOfMonth, getISODay, parseISO, startOfMonth, subMonths } from 'date-fns'
import { currentMonth, monthLabel, toISO } from '~/utils/dates'

definePageMeta({ middleware: 'auth' })

/** Statistiques et rapports (module 5.11) + exports (5.12). */
const stats = useStats()
const api = useApi()
const data = useDataStore()
const toast = useToast()
const user = useCurrentUser()
const { format, percent } = useMoney()
const { formatDate } = useDateFormat()

const tab = ref<'monthly' | 'annual' | 'category' | 'compare' | 'cashflow' | 'calendar'>('monthly')
const tabs = [
  { value: 'monthly', label: 'Mensuel', icon: 'lucide:calendar' },
  { value: 'annual', label: 'Annuel', icon: 'lucide:calendar-range' },
  { value: 'category', label: 'Par catégorie', icon: 'lucide:chart-line' },
  { value: 'compare', label: 'Comparer', icon: 'lucide:git-compare' },
  { value: 'cashflow', label: 'Trésorerie', icon: 'lucide:waves' },
  { value: 'calendar', label: 'Calendrier', icon: 'lucide:grid-3x3' },
]
const loc = computed(() => user.value?.locale ?? 'fr')
const error = ref<string | null>(null)
const loading = ref(false)
async function run<T>(fn: () => Promise<T>): Promise<T | null> {
  loading.value = true
  error.value = null
  try { return await fn() }
  catch (e: any) { error.value = e.message; return null }
  finally { loading.value = false }
}

// --- Rapport mensuel (STAT-01) ---
const month = ref(currentMonth())
const monthly = ref<any>(null)
const loadMonthly = async () => { monthly.value = await run(() => stats.monthlyReport(month.value)) }

// --- Rapport annuel (STAT-02) ---
const year = ref(new Date().getFullYear())
const annual = ref<any>(null)
const loadAnnual = async () => { annual.value = await run(() => stats.annual(year.value)) }
const annualMonths = computed(() => (annual.value?.months ?? []).map((m: any) => monthLabel(m.month, loc.value, true)))

// --- Évolution d'une catégorie (STAT-03) ---
const categoryId = ref<number | null>(null)
const evolution = ref<{ month: string, total: number }[]>([])
const loadCategory = async () => {
  if (!categoryId.value) return
  evolution.value = (await run(() => stats.categoryEvolution(categoryId.value!))) ?? []
}
const evolutionAvg = computed(() => evolution.value.length ? evolution.value.reduce((s, m) => s + m.total, 0) / evolution.value.length : 0)
const selectedCategory = computed(() => data.categoryById.get(categoryId.value ?? 0))

// --- Comparaison de périodes (STAT-04) ---
const lastMonth = subMonths(new Date(), 1)
const cmp = reactive({
  a_from: toISO(startOfMonth(subMonths(new Date(), 2))), a_to: toISO(endOfMonth(subMonths(new Date(), 2))),
  b_from: toISO(startOfMonth(lastMonth)), b_to: toISO(endOfMonth(lastMonth)),
})
const comparison = ref<any>(null)
const loadCompare = async () => { comparison.value = await run(() => stats.compare({ ...cmp })) }

// --- Trésorerie prévisionnelle / historique (STAT-06) ---
const flowRange = reactive({ from: toISO(startOfMonth(subMonths(new Date(), 2))), to: toISO(endOfMonth(new Date())) })
const cashflow = ref<{ date: string, balance: number }[]>([])
const loadCashflow = async () => { cashflow.value = (await run(() => stats.cashflow(flowRange.from, flowRange.to))) ?? [] }

// --- Calendrier thermique (STAT-05) ---
const calMonth = ref(currentMonth())
const calendar = ref<{ date: string, expense: number, income: number }[]>([])
const loadCalendar = async () => {
  const start = parseISO(`${calMonth.value}-01`)
  calendar.value = (await run(() => stats.calendar(toISO(start), toISO(endOfMonth(start))))) ?? []
}
const calCells = computed(() => {
  const start = parseISO(`${calMonth.value}-01`)
  const days = eachDayOfInterval({ start, end: endOfMonth(start) })
  const map = new Map(calendar.value.map(d => [d.date, d]))
  const max = Math.max(1, ...calendar.value.map(d => d.expense))
  const weekStart = user.value?.week_start ?? 1
  const offset = (getISODay(start) - (weekStart === 0 ? 7 : 1) + 7) % 7
  return {
    offset,
    days: days.map((d) => {
      const iso = toISO(d)
      const v = map.get(iso)
      const expense = v?.expense ?? 0
      return { iso, day: d.getDate(), expense, income: v?.income ?? 0, intensity: expense ? 0.15 + 0.85 * (expense / max) : 0 }
    }),
  }
})
const weekDays = computed(() => {
  const names = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim']
  return user.value?.week_start === 0 ? ['Dim', ...names.slice(0, 6)] : names
})

const loaders: Record<string, () => Promise<void>> = { monthly: loadMonthly, annual: loadAnnual, category: loadCategory, compare: loadCompare, cashflow: loadCashflow, calendar: loadCalendar }
watch(tab, t => loaders[t]?.())
watch(month, loadMonthly)
watch(year, loadAnnual)
watch(categoryId, loadCategory)
watch(calMonth, loadCalendar)
watch(() => data.version, () => loaders[tab.value]?.())
onMounted(async () => {
  await data.ensure()
  categoryId.value = data.categoriesOf('expense')[0]?.id ?? null
  loadMonthly()
})

// --- Exports (EXP-01, 02, 03) ---
const exporting = ref<string | null>(null)
async function exportFile(kind: 'csv' | 'xlsx' | 'pdf') {
  exporting.value = kind
  try {
    if (kind === 'pdf') await api.download('/exports/transactions', { format: 'pdf', month: month.value }, `rapport-${month.value}.pdf`)
    else {
      const [from, to] = tab.value === 'annual' ? [`${year.value}-01-01`, `${year.value}-12-31`] : [monthly.value?.from, monthly.value?.to]
      await api.download('/exports/transactions', { format: kind, from, to }, `transactions.${kind}`)
    }
  }
  catch (e: any) { toast.error(e.message) }
  finally { exporting.value = null }
}

const doughnut = (rows: any[]) => (rows ?? []).map(c => ({ label: c.name, value: c.total, color: c.color, id: c.category_id }))
function openCategory(from: string, to: string, id?: number | null) {
  navigateTo({ path: '/transactions', query: { period: 'custom', from, to, type: 'expense', ...(id ? { category_ids: String(id) } : {}) } })
}
</script>

<template>
  <div>
    <PageTitle :title="$t('nav.reports')" subtitle="Comprenez où va votre argent.">
      <template #actions>
        <BaseButton variant="secondary" icon="lucide:file-text" :loading="exporting === 'pdf'" @click="exportFile('pdf')">PDF</BaseButton>
        <BaseButton variant="secondary" icon="lucide:file-spreadsheet" :loading="exporting === 'xlsx'" @click="exportFile('xlsx')">Excel</BaseButton>
        <BaseButton variant="secondary" icon="lucide:download" :loading="exporting === 'csv'" @click="exportFile('csv')">CSV</BaseButton>
      </template>
    </PageTitle>

    <BaseTabs v-model="tab" :tabs="tabs" class="mb-6" />
    <ErrorState v-if="error" :message="error" @retry="loaders[tab]?.()" />

    <!-- Mensuel -->
    <section v-else-if="tab === 'monthly'" class="space-y-6">
      <div class="flex justify-end"><PeriodSelector v-model="month" /></div>
      <SkeletonLoader v-if="loading && !monthly" variant="block" />
      <template v-else-if="monthly">
        <div class="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <div class="card p-4"><p class="text-xs muted">Revenus</p><p class="tabular font-display text-xl font-bold text-forest-700 dark:text-leaf">{{ format(monthly.totals.income) }}</p></div>
          <div class="card p-4"><p class="text-xs muted">Dépenses</p><p class="tabular font-display text-xl font-bold text-red-600 dark:text-red-400">{{ format(monthly.totals.expense) }}</p></div>
          <div class="card p-4"><p class="text-xs muted">Épargne</p><p class="tabular font-display text-xl font-bold">{{ format(monthly.totals.savings, undefined, { sign: true }) }}</p></div>
          <div class="card p-4"><p class="text-xs muted">Moyenne / jour</p><p class="tabular font-display text-xl font-bold">{{ format(monthly.average_per_day) }}</p></div>
        </div>
        <div class="grid gap-6 lg:grid-cols-2">
          <BaseCard title="Dépenses par catégorie" :subtitle="`${formatDate(monthly.from)} – ${formatDate(monthly.to)}`">
            <p v-if="!monthly.by_category.length" class="text-sm muted">Aucune dépense sur ce mois.</p>
            <div v-else class="grid items-center gap-4 sm:grid-cols-[200px_minmax(0,1fr)] lg:grid-cols-1 xl:grid-cols-[200px_minmax(0,1fr)]">
              <LazyDoughnutChart :items="doughnut(monthly.by_category)" center-label="Dépenses" :center-value="format(monthly.totals.expense)" aria-label="Dépenses du mois par catégorie" @select="id => openCategory(monthly.from, monthly.to, id)" />
              <ul class="space-y-1.5 text-sm">
                <li v-for="c in monthly.by_category" :key="c.name" class="flex items-center gap-2">
                  <span class="size-2.5 rounded-full" :style="{ backgroundColor: c.color }" /><span class="flex-1 truncate">{{ c.name }}</span>
                  <span class="text-xs muted">{{ c.percent }} %</span><span class="tabular w-20 text-right font-semibold">{{ format(c.total) }}</span>
                </li>
              </ul>
            </div>
          </BaseCard>
          <BaseCard title="Plus grosses dépenses" :padded="false">
            <div class="py-2">
              <p v-if="!monthly.top_expenses.length" class="px-5 text-sm muted">Aucune dépense.</p>
              <TransactionItem v-for="t in monthly.top_expenses" :key="t.id" :transaction="t" compact />
            </div>
          </BaseCard>
          <BaseCard v-if="monthly.income_by_category.length" title="Sources de revenus" class="lg:col-span-2">
            <ul class="grid gap-x-8 gap-y-2 text-sm sm:grid-cols-2">
              <li v-for="c in monthly.income_by_category" :key="c.name" class="flex items-center gap-2">
                <span class="size-2.5 rounded-full" :style="{ backgroundColor: c.color }" /><span class="flex-1">{{ c.name }}</span><span class="tabular font-semibold">{{ format(c.total) }}</span>
              </li>
            </ul>
          </BaseCard>
        </div>
      </template>
    </section>

    <!-- Annuel -->
    <section v-else-if="tab === 'annual'" class="space-y-6">
      <div class="flex items-center justify-end gap-2">
        <BaseButton variant="secondary" size="sm" icon="lucide:chevron-left" aria-label="Année précédente" @click="year--" />
        <span class="w-16 text-center font-display font-bold">{{ year }}</span>
        <BaseButton variant="secondary" size="sm" icon="lucide:chevron-right" aria-label="Année suivante" :disabled="year >= new Date().getFullYear()" @click="year++" />
      </div>
      <SkeletonLoader v-if="loading && !annual" variant="block" />
      <template v-else-if="annual">
        <div class="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <div class="card p-4"><p class="text-xs muted">Revenus</p><p class="tabular font-display text-xl font-bold text-forest-700 dark:text-leaf">{{ format(annual.totals.income) }}</p></div>
          <div class="card p-4"><p class="text-xs muted">Dépenses</p><p class="tabular font-display text-xl font-bold text-red-600 dark:text-red-400">{{ format(annual.totals.expense) }}</p></div>
          <div class="card p-4"><p class="text-xs muted">Épargne</p><p class="tabular font-display text-xl font-bold">{{ format(annual.totals.savings, undefined, { sign: true }) }}</p></div>
          <div class="card p-4"><p class="text-xs muted">Taux d'épargne</p><p class="font-display text-xl font-bold">{{ annual.savings_rate === null ? '—' : `${annual.savings_rate} %` }}</p></div>
        </div>
        <BaseCard title="Revenus et dépenses par mois">
          <LazyBarChart :labels="annualMonths" :datasets="[{ label: 'Revenus', data: annual.months.map((m: any) => m.income), color: '#A2DB91' }, { label: 'Dépenses', data: annual.months.map((m: any) => m.expense), color: '#B095CF' }]" :height="280" :aria-label="`Revenus et dépenses ${year}`" />
        </BaseCard>
        <BaseCard v-if="annual.category_matrix.length" title="Catégories × mois" :padded="false">
          <div class="scrollbar-thin overflow-x-auto px-2 pb-3">
            <table class="w-full min-w-[900px] text-xs">
              <caption class="sr-only">Dépenses par catégorie et par mois</caption>
              <thead><tr class="text-left muted"><th class="sticky left-0 bg-white px-3 py-2 font-medium dark:bg-night-card">Catégorie</th><th v-for="m in annualMonths" :key="m" class="px-2 py-2 text-right font-medium">{{ m }}</th><th class="px-3 py-2 text-right font-semibold">Total</th></tr></thead>
              <tbody class="divide-y divide-slate-100 dark:divide-night-line">
                <tr v-for="row in annual.category_matrix" :key="row.name">
                  <td class="sticky left-0 bg-white px-3 py-2 font-medium dark:bg-night-card"><span class="mr-1.5 inline-block size-2 rounded-full" :style="{ backgroundColor: row.color }" />{{ row.name }}</td>
                  <td v-for="(v, m) in row.months" :key="m" class="tabular px-2 py-2 text-right" :class="{ 'muted': !v }">{{ v ? format(v as number, undefined, { decimals: false }) : '–' }}</td>
                  <td class="tabular px-3 py-2 text-right font-semibold">{{ format(row.total, undefined, { decimals: false }) }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </BaseCard>
      </template>
    </section>

    <!-- Évolution d'une catégorie -->
    <section v-else-if="tab === 'category'" class="space-y-6">
      <div class="max-w-sm"><CategoryPicker v-model="categoryId" type="expense" label="Catégorie" /></div>
      <SkeletonLoader v-if="loading && !evolution.length" variant="block" />
      <BaseCard v-else-if="evolution.length" :title="selectedCategory?.name" :subtitle="`Moyenne : ${format(evolutionAvg)} / mois`">
        <LazyLineChart :labels="evolution.map(m => monthLabel(m.month, loc, true))" :datasets="[{ label: selectedCategory?.name || 'Catégorie', data: evolution.map(m => m.total), color: selectedCategory?.color || '#3B7A77' }]" :height="280" aria-label="Évolution mensuelle de la catégorie" />
      </BaseCard>
    </section>

    <!-- Comparaison -->
    <section v-else-if="tab === 'compare'" class="space-y-6">
      <form class="card grid gap-4 p-5 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_auto]" @submit.prevent="loadCompare">
        <fieldset class="grid grid-cols-2 gap-2"><legend class="label mb-1">Période A</legend><BaseInput v-model="cmp.a_from" type="date" label="Du" sr-only-label /><BaseInput v-model="cmp.a_to" type="date" label="Au" sr-only-label /></fieldset>
        <fieldset class="grid grid-cols-2 gap-2"><legend class="label mb-1">Période B</legend><BaseInput v-model="cmp.b_from" type="date" label="Du" sr-only-label /><BaseInput v-model="cmp.b_to" type="date" label="Au" sr-only-label /></fieldset>
        <div class="flex items-end"><BaseButton type="submit" icon="lucide:git-compare" :loading="loading" block>Comparer</BaseButton></div>
      </form>
      <template v-if="comparison">
        <div class="grid gap-3 sm:grid-cols-3">
          <div v-for="k in ['income', 'expense', 'savings']" :key="k" class="card p-4">
            <p class="text-xs muted">{{ { income: 'Revenus', expense: 'Dépenses', savings: 'Épargne' }[k] }}</p>
            <p class="tabular mt-1 text-sm"><span class="muted">A :</span> {{ format(comparison.period_a.totals[k]) }}</p>
            <p class="tabular font-display text-lg font-bold"><span class="text-sm font-normal muted">B :</span> {{ format(comparison.period_b.totals[k]) }}</p>
          </div>
        </div>
        <BaseCard title="Écarts par catégorie" :padded="false">
          <table class="w-full text-sm">
            <caption class="sr-only">Comparaison des dépenses par catégorie</caption>
            <thead><tr class="text-left text-xs muted"><th class="px-5 py-2 font-medium">Catégorie</th><th class="px-3 text-right font-medium">A</th><th class="px-3 text-right font-medium">B</th><th class="px-5 text-right font-medium">Écart</th></tr></thead>
            <tbody class="divide-y divide-slate-100 dark:divide-night-line">
              <tr v-for="r in comparison.categories" :key="r.name">
                <td class="px-5 py-2.5"><span class="mr-2 inline-block size-2.5 rounded-full" :style="{ backgroundColor: r.color }" />{{ r.name }}</td>
                <td class="tabular px-3 text-right">{{ format(r.period_a) }}</td>
                <td class="tabular px-3 text-right">{{ format(r.period_b) }}</td>
                <td class="tabular px-5 text-right font-semibold" :class="r.difference > 0 ? 'text-red-600 dark:text-red-400' : r.difference < 0 ? 'text-forest-700 dark:text-leaf' : ''">
                  {{ format(r.difference, undefined, { sign: true }) }}<span v-if="r.percent !== null" class="ml-1 text-xs font-normal">({{ percent(r.percent) }})</span>
                </td>
              </tr>
            </tbody>
          </table>
        </BaseCard>
      </template>
    </section>

    <!-- Trésorerie -->
    <section v-else-if="tab === 'cashflow'" class="space-y-6">
      <form class="card flex flex-wrap items-end gap-3 p-5" @submit.prevent="loadCashflow">
        <BaseInput v-model="flowRange.from" type="date" label="Du" />
        <BaseInput v-model="flowRange.to" type="date" label="Au" />
        <BaseButton type="submit" icon="lucide:refresh-cw" :loading="loading">Afficher</BaseButton>
      </form>
      <BaseCard v-if="cashflow.length" title="Évolution du solde total" subtitle="Les dates futures incluent les transactions récurrentes prévues.">
        <LazyLineChart :labels="cashflow.map(p => formatDate(p.date, 'd MMM'))" :datasets="[{ label: 'Solde', data: cashflow.map(p => p.balance), color: '#3B8080' }]" :height="300" aria-label="Solde total jour par jour" />
      </BaseCard>
    </section>

    <!-- Calendrier -->
    <section v-else-if="tab === 'calendar'" class="space-y-4">
      <div class="flex justify-end"><PeriodSelector v-model="calMonth" /></div>
      <BaseCard :title="monthLabel(calMonth, loc)" subtitle="Intensité des dépenses jour par jour">
        <div class="grid grid-cols-7 gap-1.5 text-center sm:gap-2" role="grid" :aria-label="`Calendrier des dépenses ${monthLabel(calMonth, loc)}`">
          <div v-for="d in weekDays" :key="d" class="pb-1 text-xs font-medium muted" role="columnheader">{{ d }}</div>
          <div v-for="i in calCells.offset" :key="`e${i}`" aria-hidden="true" />
          <NuxtLink
            v-for="c in calCells.days" :key="c.iso"
            :to="{ path: '/transactions', query: { period: 'custom', from: c.iso, to: c.iso } }"
            class="relative flex aspect-square flex-col items-center justify-center rounded-lg border border-slate-100 text-xs transition hover:ring-2 hover:ring-forest-400 dark:border-night-line"
            :style="c.intensity ? { backgroundColor: `rgba(176, 149, 207, ${c.intensity})` } : {}"
            :aria-label="`${formatDate(c.iso, 'd MMMM')} : ${format(c.expense)} de dépenses`"
            :title="`${format(c.expense)} dépensés${c.income ? ` · ${format(c.income)} reçus` : ''}`"
          >
            <span class="font-semibold">{{ c.day }}</span>
            <span v-if="c.expense" class="tabular hidden text-[10px] sm:block">{{ format(c.expense, undefined, { compact: true }) }}</span>
            <span v-if="c.income" class="absolute right-1 top-1 size-1.5 rounded-full bg-forest-600 dark:bg-leaf" aria-hidden="true" />
          </NuxtLink>
        </div>
        <p class="mt-3 flex items-center gap-2 text-xs muted"><span class="inline-block size-3 rounded" style="background: rgba(176,149,207,.3)" /> faible <span class="inline-block size-3 rounded" style="background: rgba(176,149,207,1)" /> élevé <span class="ml-3 inline-block size-1.5 rounded-full bg-forest-600" /> revenu reçu</p>
      </BaseCard>
    </section>
  </div>
</template>
