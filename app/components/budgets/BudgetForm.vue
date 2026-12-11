<script setup lang="ts">
import type { Budget } from '~/types'
import { BUDGET_PERIODS } from '~/utils/constants'

/** Création / modification d'un budget (BUD-01, 04, 05, 07). */
const open = defineModel<boolean>('open', { default: false })
const props = defineProps<{ budget?: Budget | null }>()
const emit = defineEmits<{ saved: [] }>()
const data = useDataStore()
const { save, suggest } = useBudgets()
const toast = useToast()
const user = useCurrentUser()
const { format } = useMoney()

const form = reactive({ category_id: null as number | null, amount: '', period: 'monthly', thresholds: '80, 100', rollover: false })
const errors = ref<Record<string, string>>({})
const loading = ref(false)
const suggestion = ref<string | null>(null)

watch(open, async (v) => {
  if (!v) return
  errors.value = {}
  const b = props.budget
  Object.assign(form, b
    ? { category_id: b.category_id, amount: b.amount, period: b.period, thresholds: b.alert_thresholds.join(', '), rollover: b.rollover }
    : { category_id: null, amount: '', period: 'monthly', thresholds: '80, 100', rollover: false })
  loadSuggestion()
})

async function loadSuggestion() {
  suggestion.value = null
  try { suggestion.value = await suggest(form.category_id) }
  catch { /* ignore */ }
}
watch(() => form.category_id, loadSuggestion)

const categories = computed(() => data.categoriesOf('expense').filter(c => c.depth === 0))

async function submit() {
  loading.value = true
  errors.value = {}
  const thresholds = form.thresholds.split(/[,; ]+/).map(Number).filter(n => n > 0 && n <= 200)
  try {
    await save({ category_id: form.category_id, amount: form.amount.replace(',', '.'), period: form.period as any, alert_thresholds: thresholds, rollover: form.rollover }, props.budget?.id)
    toast.success(props.budget ? 'Budget modifié.' : 'Budget créé.')
    open.value = false
    emit('saved')
  }
  catch (e: any) {
    errors.value = Object.fromEntries(Object.entries(e.errors || {}).map(([k, m]) => [k, (m as string[])[0]!]))
    if (!Object.keys(errors.value).length) toast.error(e.message)
  }
  finally { loading.value = false }
}
</script>

<template>
  <BaseModal v-model:open="open" :title="budget ? 'Modifier le budget' : 'Nouveau budget'">
    <form id="budget-form" class="space-y-4" @submit.prevent="submit">
      <BaseSelect v-model="form.category_id" label="Catégorie" :error="errors.category_id">
        <option :value="null">Budget global (toutes les dépenses)</option>
        <option v-for="c in categories" :key="c.id" :value="c.id">{{ c.name }}</option>
      </BaseSelect>
      <div class="grid gap-4 sm:grid-cols-2">
        <div>
          <BaseInput v-model="form.amount" label="Montant maximum" inputmode="decimal" :suffix="user?.currency" required :error="errors.amount" />
          <button v-if="suggestion && Number(suggestion) > 0" type="button" class="mt-1 text-xs link" @click="form.amount = suggestion!">
            <Icon name="lucide:sparkles" class="inline size-3" aria-hidden="true" /> Suggestion : {{ format(suggestion) }} (moyenne des 3 derniers mois)
          </button>
        </div>
        <BaseSelect v-model="form.period" label="Période" :options="Object.entries(BUDGET_PERIODS).map(([value, label]) => ({ value, label }))" />
      </div>
      <BaseInput v-model="form.thresholds" label="Seuils d'alerte (%)" hint="Séparés par des virgules. Par défaut : 80, 100." :error="errors.alert_thresholds" />
      <BaseToggle v-model="form.rollover" label="Reporter le reste" description="Le montant non dépensé s'ajoute à la période suivante." />
    </form>
    <template #footer>
      <BaseButton variant="secondary" @click="open = false">Annuler</BaseButton>
      <BaseButton type="submit" form="budget-form" :loading="loading">{{ budget ? 'Enregistrer' : 'Créer le budget' }}</BaseButton>
    </template>
  </BaseModal>
</template>
