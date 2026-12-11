<script setup lang="ts">
import type { Account } from '~/types'
import { ACCOUNT_TYPES, CURRENCIES } from '~/utils/constants'

/** Création / modification d'un compte (CPT-01, CPT-02). */
const open = defineModel<boolean>('open', { default: false })
const props = defineProps<{ account?: Account | null }>()
const { save } = useAccounts()
const toast = useToast()
const user = useCurrentUser()

const form = reactive({ name: '', type: 'checking', initial_balance: '0', currency: 'EUR', color: '#086313' })
const errors = ref<Record<string, string>>({})
const loading = ref(false)

watch(open, (v) => {
  if (!v) return
  errors.value = {}
  const a = props.account
  Object.assign(form, a
    ? { name: a.name, type: a.type, initial_balance: a.initial_balance, currency: a.currency, color: a.color }
    : { name: '', type: 'checking', initial_balance: '0', currency: user.value?.currency || 'EUR', color: '#086313' })
})

async function submit() {
  loading.value = true
  errors.value = {}
  try {
    await save({ ...form, initial_balance: String(form.initial_balance).replace(',', '.') }, props.account?.id)
    toast.success(props.account ? 'Compte modifié.' : 'Compte créé.')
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
  <BaseModal v-model:open="open" :title="account ? 'Modifier le compte' : 'Nouveau compte'">
    <form id="account-form" class="space-y-4" @submit.prevent="submit">
      <BaseInput v-model="form.name" label="Nom" placeholder="Ex. Compte courant, Livret A…" maxlength="100" required :error="errors.name" />
      <div class="grid gap-4 sm:grid-cols-2">
        <BaseSelect v-model="form.type" label="Type" :options="Object.entries(ACCOUNT_TYPES).map(([value, t]) => ({ value, label: t.label }))" :error="errors.type" />
        <BaseSelect v-model="form.currency" label="Devise" :options="CURRENCIES.map(c => ({ value: c.code, label: c.label }))" :error="errors.currency" />
      </div>
      <BaseInput v-model="form.initial_balance" label="Solde initial" inputmode="decimal" :suffix="form.currency" hint="Le solde est ensuite toujours calculé à partir des transactions." :error="errors.initial_balance" />
      <ColorPicker v-model="form.color" label="Couleur" />
    </form>
    <template #footer>
      <BaseButton variant="secondary" @click="open = false">Annuler</BaseButton>
      <BaseButton type="submit" form="account-form" :loading="loading">{{ account ? 'Enregistrer' : 'Créer le compte' }}</BaseButton>
    </template>
  </BaseModal>
</template>
