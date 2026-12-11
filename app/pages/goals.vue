<script setup lang="ts">
import type { SavingsGoal } from '~/types'
import { PALETTE } from '~/utils/constants'
import { today } from '~/utils/dates'

definePageMeta({ middleware: 'auth' })

/** Objectifs d'épargne (module 5.9). */
const api = useApi()
const toast = useToast()
const { confirm } = useConfirm()
const { format } = useMoney()
const { formatDate } = useDateFormat()

const items = ref<SavingsGoal[]>([])
const loading = ref(true)
const error = ref<string | null>(null)
async function load() {
  error.value = null
  try { items.value = (await api.get<{ data: SavingsGoal[] }>('/savings-goals')).data }
  catch (e: any) { error.value = e.message }
  finally { loading.value = false }
}
onMounted(load)

const ongoing = computed(() => items.value.filter(g => !g.completed_at))
const completed = computed(() => items.value.filter(g => g.completed_at))
const saved = computed(() => items.value.reduce((s, g) => s + Number(g.current_amount), 0))

// Formulaire objectif (OBJ-01)
const form = reactive({ open: false, id: 0, name: '', target_amount: '', target_date: '', icon: 'lucide:piggy-bank', color: PALETTE[2] as string, errors: {} as Record<string, string>, loading: false })
function openForm(g: SavingsGoal | null = null) {
  Object.assign(form, { open: true, id: g?.id ?? 0, name: g?.name ?? '', target_amount: g?.target_amount ?? '', target_date: g?.target_date ?? '', icon: g?.icon ?? 'lucide:piggy-bank', color: g?.color ?? PALETTE[2], errors: {} })
}
async function submit() {
  form.loading = true
  form.errors = {}
  try {
    const payload = { name: form.name, target_amount: String(form.target_amount).replace(',', '.'), target_date: form.target_date || null, icon: form.icon, color: form.color }
    form.id ? await api.put(`/savings-goals/${form.id}`, payload) : await api.post('/savings-goals', payload)
    toast.success(form.id ? 'Objectif modifié.' : 'Objectif créé.')
    form.open = false
    load()
  }
  catch (e: any) {
    form.errors = Object.fromEntries(Object.entries(e.errors || {}).map(([k, m]) => [k, (m as string[])[0]!]))
    if (!Object.keys(form.errors).length) toast.error(e.message)
  }
  finally { form.loading = false }
}

// Versements / retraits (OBJ-02)
const contrib = reactive({ goal: null as SavingsGoal | null, mode: 'add' as 'add' | 'remove', amount: '', date: today(), note: '', error: '', loading: false })
function openContribute(g: SavingsGoal) { Object.assign(contrib, { goal: g, mode: 'add', amount: '', date: today(), note: '', error: '' }) }
async function submitContribution() {
  if (!contrib.goal) return
  contrib.loading = true
  contrib.error = ''
  try {
    const amount = Math.abs(Number(String(contrib.amount).replace(',', '.'))) * (contrib.mode === 'remove' ? -1 : 1)
    const res = await api.post<{ completed: boolean }>(`/savings-goals/${contrib.goal.id}/contributions`, { amount, date: contrib.date, note: contrib.note || null })
    if (res.completed) toast.success(`🎉 Félicitations, objectif « ${contrib.goal.name} » atteint !`)
    else toast.success(contrib.mode === 'add' ? 'Versement enregistré.' : 'Retrait enregistré.')
    contrib.goal = null
    load()
  }
  catch (e: any) { contrib.error = e.field?.('amount') || e.message }
  finally { contrib.loading = false }
}

// Historique des versements
const historyGoal = ref<SavingsGoal | null>(null)
async function openHistory(g: SavingsGoal) {
  historyGoal.value = g
  try { historyGoal.value = (await api.get<{ data: SavingsGoal }>(`/savings-goals/${g.id}`)).data }
  catch (e: any) { toast.error(e.message) }
}
async function deleteContribution(id: number) {
  if (!historyGoal.value || !(await confirm({ title: 'Annuler ce mouvement ?', confirmLabel: 'Supprimer', danger: true }))) return
  try { await api.del(`/savings-goals/${historyGoal.value.id}/contributions/${id}`); await openHistory(historyGoal.value); load() }
  catch (e: any) { toast.error(e.message) }
}

async function destroy(g: SavingsGoal) {
  if (!(await confirm({ title: `Supprimer « ${g.name} » ?`, message: 'L\'historique des versements sera perdu.', confirmLabel: 'Supprimer', danger: true }))) return
  try { await api.del(`/savings-goals/${g.id}`); toast.success('Objectif supprimé.'); load() }
  catch (e: any) { toast.error(e.message) }
}
</script>

<template>
  <div>
    <PageTitle :title="$t('nav.goals')" subtitle="Mettez de côté pour ce qui compte.">
      <template #actions><BaseButton icon="lucide:plus" @click="openForm()">Nouvel objectif</BaseButton></template>
    </PageTitle>

    <ErrorState v-if="error" :message="error" @retry="load" />
    <SkeletonLoader v-else-if="loading" variant="cards" />
    <div v-else-if="!items.length" class="card">
      <EmptyState icon="lucide:piggy-bank" title="Aucun objectif d'épargne" description="Vacances, fonds d'urgence, nouvel ordinateur… fixez un montant et une date." action-label="Créer un objectif" @action="openForm()" />
    </div>
    <template v-else>
      <div class="mb-6 rounded-2xl bg-gradient-to-br from-forest to-lagoon p-6 text-white shadow-lg">
        <p class="text-sm text-white/75">Total épargné sur vos objectifs</p>
        <p class="tabular mt-1 font-display text-3xl font-extrabold">{{ format(saved) }}</p>
        <p class="mt-1 text-sm text-white/75">{{ ongoing.length }} en cours · {{ completed.length }} atteint(s)</p>
      </div>
      <div class="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        <GoalCard v-for="g in ongoing" :key="g.id" :goal="g" @contribute="openContribute(g)" @history="openHistory(g)" @edit="openForm(g)" @remove="destroy(g)" />
      </div>
      <section v-if="completed.length" class="mt-8">
        <h2 class="mb-3 flex items-center gap-2 font-display text-lg font-bold"><Icon name="lucide:trophy" class="size-5 text-amber-500" /> Objectifs atteints</h2>
        <div class="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          <GoalCard v-for="g in completed" :key="g.id" :goal="g" @contribute="openContribute(g)" @history="openHistory(g)" @edit="openForm(g)" @remove="destroy(g)" />
        </div>
      </section>
    </template>

    <BaseModal v-model:open="form.open" :title="form.id ? 'Modifier l\'objectif' : 'Nouvel objectif'">
      <form id="goal-form" class="space-y-4" @submit.prevent="submit">
        <BaseInput v-model="form.name" label="Nom" placeholder="Vacances au Japon" :error="form.errors.name" required maxlength="100" />
        <div class="grid gap-4 sm:grid-cols-2">
          <BaseInput v-model="form.target_amount" label="Montant cible" inputmode="decimal" icon="lucide:target" :error="form.errors.target_amount" required />
          <BaseInput v-model="form.target_date" type="date" label="Date cible (facultatif)" :error="form.errors.target_date" />
        </div>
        <IconPicker v-model="form.icon" label="Icône" :color="form.color" />
        <ColorPicker v-model="form.color" label="Couleur" />
      </form>
      <template #footer>
        <BaseButton variant="secondary" @click="form.open = false">Annuler</BaseButton>
        <BaseButton type="submit" form="goal-form" :loading="form.loading">Enregistrer</BaseButton>
      </template>
    </BaseModal>

    <BaseModal :open="!!contrib.goal" :title="contrib.goal?.name" size="sm" @update:open="v => { if (!v) contrib.goal = null }">
      <form id="contrib-form" class="space-y-4" @submit.prevent="submitContribution">
        <BaseTabs v-model="contrib.mode" :tabs="[{ value: 'add', label: 'Verser', icon: 'lucide:plus' }, { value: 'remove', label: 'Retirer', icon: 'lucide:minus' }]" />
        <p v-if="contrib.goal" class="text-sm muted">Épargné : <strong class="text-slate-900 dark:text-white">{{ format(contrib.goal.current_amount) }}</strong> sur {{ format(contrib.goal.target_amount) }}</p>
        <BaseInput v-model="contrib.amount" label="Montant" inputmode="decimal" :error="contrib.error" required autofocus />
        <BaseInput v-model="contrib.date" type="date" label="Date" />
        <BaseInput v-model="contrib.note" label="Note (facultatif)" maxlength="255" />
      </form>
      <template #footer>
        <BaseButton variant="secondary" @click="contrib.goal = null">Annuler</BaseButton>
        <BaseButton type="submit" form="contrib-form" :loading="contrib.loading">Valider</BaseButton>
      </template>
    </BaseModal>

    <BaseModal :open="!!historyGoal" :title="historyGoal ? `Historique — ${historyGoal.name}` : ''" @update:open="v => { if (!v) historyGoal = null }">
      <p v-if="!historyGoal?.contributions" class="text-sm muted">Chargement…</p>
      <p v-else-if="!historyGoal.contributions.length" class="text-sm muted">Aucun versement pour l'instant.</p>
      <ul v-else class="divide-y divide-slate-100 dark:divide-night-line">
        <li v-for="c in historyGoal.contributions" :key="c.id" class="flex items-center gap-3 py-2.5">
          <div class="flex-1"><p class="text-sm font-medium">{{ formatDate(c.date) }}</p><p v-if="c.note" class="text-xs muted">{{ c.note }}</p></div>
          <AmountDisplay :amount="c.amount" type="auto" size="sm" />
          <BaseButton size="sm" variant="ghost" icon="lucide:trash-2" class="!text-red-600" aria-label="Supprimer ce mouvement" @click="deleteContribution(c.id)" />
        </li>
      </ul>
    </BaseModal>
  </div>
</template>
