<script setup lang="ts">
import { today } from '~/utils/dates'

/** Virement entre comptes (CPT-05) : deux mouvements liés, ni dépense ni revenu. */
const open = defineModel<boolean>('open', { default: false })
const data = useDataStore()
const { transfer } = useAccounts()
const toast = useToast()

const form = reactive({ from_account_id: null as number | null, to_account_id: null as number | null, amount: '', to_amount: '', date: today(), description: '' })
const errors = ref<Record<string, string>>({})
const loading = ref(false)

watch(open, (v) => {
  if (!v) return
  errors.value = {}
  const acc = data.activeAccounts
  Object.assign(form, { from_account_id: acc[0]?.id ?? null, to_account_id: acc[1]?.id ?? null, amount: '', to_amount: '', date: today(), description: '' })
})

const from = computed(() => data.accountById.get(form.from_account_id!))
const to = computed(() => data.accountById.get(form.to_account_id!))
const differentCurrency = computed(() => from.value && to.value && from.value.currency !== to.value.currency)
const options = computed(() => data.activeAccounts.map(a => ({ value: a.id, label: `${a.name} (${a.currency})` })))

async function submit() {
  loading.value = true
  errors.value = {}
  try {
    await transfer({
      ...form,
      amount: form.amount.replace(',', '.'),
      to_amount: differentCurrency.value && form.to_amount ? form.to_amount.replace(',', '.') : undefined,
      description: form.description || undefined,
    })
    open.value = false
  }
  catch (e: any) {
    errors.value = Object.fromEntries(Object.entries(e.errors || {}).map(([k, m]) => [k, (m as string[])[0]!]))
    if (!Object.keys(errors.value).length) toast.error(e.message)
  }
  finally { loading.value = false }
}
</script>

<template>
  <BaseModal v-model:open="open" title="Virement entre comptes">
    <form id="transfer-form" class="space-y-4" @submit.prevent="submit">
      <div class="grid items-end gap-3 sm:grid-cols-[1fr_auto_1fr]">
        <BaseSelect v-model="form.from_account_id" label="Depuis" :options="options" :error="errors.from_account_id" />
        <button type="button" class="mb-1 grid size-10 place-items-center self-end justify-self-center rounded-full bg-slate-100 dark:bg-night-line" aria-label="Inverser les comptes" @click="[form.from_account_id, form.to_account_id] = [form.to_account_id, form.from_account_id]">
          <Icon name="lucide:arrow-left-right" class="size-4" />
        </button>
        <BaseSelect v-model="form.to_account_id" label="Vers" :options="options" :error="errors.to_account_id" />
      </div>
      <div class="grid gap-4 sm:grid-cols-2">
        <BaseInput v-model="form.amount" label="Montant" inputmode="decimal" :suffix="from?.currency" :error="errors.amount" required />
        <BaseInput v-if="differentCurrency" v-model="form.to_amount" label="Montant reçu" inputmode="decimal" :suffix="to?.currency" hint="Comptes en devises différentes" :error="errors.to_amount" />
        <BaseInput v-model="form.date" type="date" label="Date" :error="errors.date" />
      </div>
      <BaseInput v-model="form.description" label="Description (facultatif)" placeholder="Ex. Épargne du mois" />
      <p class="flex items-center gap-2 rounded-lg bg-forest-50 p-3 text-xs text-forest-800 dark:bg-leaf/10 dark:text-leaf">
        <Icon name="lucide:info" class="size-4 shrink-0" aria-hidden="true" />
        Un virement n'est compté ni en dépense ni en revenu dans vos statistiques.
      </p>
    </form>
    <template #footer>
      <BaseButton variant="secondary" @click="open = false">Annuler</BaseButton>
      <BaseButton type="submit" form="transfer-form" :loading="loading" icon="lucide:send">Effectuer le virement</BaseButton>
    </template>
  </BaseModal>
</template>
