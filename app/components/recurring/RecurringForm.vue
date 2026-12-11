<script setup lang="ts">
import type { RecurringTransaction } from '~/types'
import { FREQUENCIES } from '~/utils/constants'
import { today } from '~/utils/dates'

/** Création / modification d'une récurrence (REC-01, REC-04). */
const open = defineModel<boolean>('open', { default: false })
const props = defineProps<{ item?: RecurringTransaction | null }>()
const emit = defineEmits<{ saved: [] }>()
const data = useDataStore()
const api = useApi()
const toast = useToast()

const form = reactive({ type: 'expense' as 'expense' | 'income', amount: '', description: '', account_id: null as number | null, category_id: null as number | null, frequency: 'monthly', start_date: today(), end_date: '', remind: true })
const errors = ref<Record<string, string>>({})
const loading = ref(false)

watch(open, (v) => {
  if (!v) return
  errors.value = {}
  const r = props.item
  Object.assign(form, r
    ? { type: r.type, amount: r.amount, description: r.description || '', account_id: r.account_id, category_id: r.category_id, frequency: r.frequency, start_date: r.start_date, end_date: r.end_date || '', remind: r.remind }
    : { type: 'expense', amount: '', description: '', account_id: data.activeAccounts[0]?.id ?? null, category_id: null, frequency: 'monthly', start_date: today(), end_date: '', remind: true })
})
watch(() => form.type, (t) => {
  const c = form.category_id ? data.categoryById.get(form.category_id) : null
  if (c && c.type !== t) form.category_id = null
})

async function submit() {
  loading.value = true
  errors.value = {}
  const payload = { ...form, amount: form.amount.replace(',', '.'), end_date: form.end_date || null, description: form.description || null }
  try {
    if (props.item) await api.put(`/recurring-transactions/${props.item.id}`, payload)
    else await api.post('/recurring-transactions', payload)
    toast.success(props.item ? 'Récurrence modifiée.' : 'Récurrence créée.')
    data.touch()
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
  <BaseModal v-model:open="open" :title="item ? 'Modifier la récurrence' : 'Nouvelle récurrence'" size="lg">
    <form id="recurring-form" class="space-y-4" @submit.prevent="submit">
      <div class="grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1 dark:bg-night">
        <button v-for="o in [{ v: 'expense', l: 'Dépense' }, { v: 'income', l: 'Revenu' }]" :key="o.v" type="button" class="min-h-10 rounded-lg text-sm font-semibold" :class="form.type === o.v ? 'bg-white shadow-sm dark:bg-night-card' : 'text-slate-500'" :aria-pressed="form.type === o.v" @click="form.type = o.v as any">{{ o.l }}</button>
      </div>
      <div class="grid gap-4 sm:grid-cols-2">
        <BaseInput v-model="form.description" label="Libellé" placeholder="Ex. Loyer, Netflix…" maxlength="255" :error="errors.description" />
        <BaseInput v-model="form.amount" label="Montant" inputmode="decimal" required :error="errors.amount" />
        <BaseSelect v-model="form.account_id" label="Compte" :options="data.activeAccounts.map(a => ({ value: a.id, label: a.name }))" :error="errors.account_id" />
        <BaseSelect v-model="form.category_id" label="Catégorie" :error="errors.category_id">
          <option :value="null">Sans catégorie</option>
          <option v-for="c in data.categoriesOf(form.type)" :key="c.id" :value="c.id">{{ c.depth ? '↳ ' : '' }}{{ c.name }}</option>
        </BaseSelect>
        <BaseSelect v-model="form.frequency" label="Fréquence" :options="Object.entries(FREQUENCIES).map(([value, label]) => ({ value, label }))" />
        <BaseInput v-model="form.start_date" type="date" label="Date de début (1re échéance)" :error="errors.start_date" />
        <BaseInput v-model="form.end_date" type="date" label="Date de fin (facultatif)" :error="errors.end_date" />
      </div>
      <BaseToggle v-model="form.remind" label="Me rappeler la veille" description="Notification la veille de chaque échéance importante." />
    </form>
    <template #footer>
      <BaseButton variant="secondary" @click="open = false">Annuler</BaseButton>
      <BaseButton type="submit" form="recurring-form" :loading="loading">{{ item ? 'Enregistrer' : 'Créer' }}</BaseButton>
    </template>
  </BaseModal>
</template>
