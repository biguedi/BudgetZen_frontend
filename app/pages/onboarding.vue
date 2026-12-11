<script setup lang="ts">
import { ACCOUNT_TYPES, CURRENCIES } from '~/utils/constants'

definePageMeta({ layout: 'auth', middleware: 'auth' })
useHead({ title: 'Premiers pas' })

/** Premiers pas : devise, premier compte et solde initial. */
const user = useCurrentUser()
const api = useApi()
const data = useDataStore()
const toast = useToast()
const step = ref(1)
const loading = ref(false)
const form = reactive({ currency: user.value?.currency || 'EUR', account_name: 'Compte courant', account_type: 'checking', initial_balance: '' })

async function finish() {
  loading.value = true
  try {
    await data.fetchAccounts()
    const main = data.accounts[0]
    const res = await api.put<{ data: any }>('/user/profile', { currency: form.currency, onboarded: true })
    if (main) {
      await api.put(`/accounts/${main.id}`, { name: form.account_name || 'Principal', type: form.account_type, currency: form.currency, initial_balance: (form.initial_balance || '0').replace(',', '.') })
    }
    user.value = res.data
    await data.refreshAll()
    toast.success('Tout est prêt ! Ajoutez votre première dépense avec le bouton « + ».')
    await navigateTo('/dashboard')
  }
  catch (e: any) { toast.error(e.message) }
  finally { loading.value = false }
}
</script>

<template>
  <div>
    <ol class="mb-8 flex gap-2" aria-label="Étapes">
      <li v-for="i in 3" :key="i" class="h-1.5 flex-1 rounded-full" :class="i <= step ? 'bg-forest-600 dark:bg-leaf' : 'bg-slate-200 dark:bg-night-line'" :aria-current="i === step ? 'step' : undefined"><span class="sr-only">Étape {{ i }}</span></li>
    </ol>

    <section v-if="step === 1">
      <h1 class="font-display text-3xl font-extrabold">Bienvenue, {{ user?.name?.split(' ')[0] }} !</h1>
      <p class="mt-2 muted">Commençons par votre devise principale.</p>
      <div class="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-3">
        <button v-for="c in CURRENCIES.slice(0, 9)" :key="c.code" type="button" class="rounded-xl border p-3 text-left text-sm transition" :class="form.currency === c.code ? 'border-forest-600 bg-forest-50 ring-2 ring-forest-600/20 dark:border-leaf dark:bg-leaf/10' : 'border-slate-200 hover:border-slate-300 dark:border-night-line'" :aria-pressed="form.currency === c.code" @click="form.currency = c.code">
          <p class="font-bold">{{ c.code }}</p><p class="truncate text-xs muted">{{ c.label }}</p>
        </button>
      </div>
      <BaseButton class="mt-8" block size="lg" icon-right="lucide:arrow-right" @click="step = 2">Continuer</BaseButton>
    </section>

    <section v-else-if="step === 2">
      <h1 class="font-display text-3xl font-extrabold">Votre premier compte</h1>
      <p class="mt-2 muted">Compte bancaire, espèces, livret… vous pourrez en ajouter d'autres plus tard.</p>
      <div class="mt-6 space-y-4">
        <BaseInput v-model="form.account_name" label="Nom du compte" maxlength="100" />
        <BaseSelect v-model="form.account_type" label="Type" :options="Object.entries(ACCOUNT_TYPES).map(([value, t]) => ({ value, label: t.label }))" />
        <BaseInput v-model="form.initial_balance" label="Solde actuel" inputmode="decimal" placeholder="0,00" :suffix="form.currency" hint="Le montant disponible aujourd'hui sur ce compte." />
      </div>
      <div class="mt-8 flex gap-3">
        <BaseButton variant="secondary" size="lg" @click="step = 1">Retour</BaseButton>
        <BaseButton class="flex-1" size="lg" icon-right="lucide:arrow-right" @click="step = 3">Continuer</BaseButton>
      </div>
    </section>

    <section v-else>
      <span class="grid size-14 place-items-center rounded-2xl bg-leaf text-plum"><Icon name="lucide:party-popper" class="size-7" /></span>
      <h1 class="mt-4 font-display text-3xl font-extrabold">C'est prêt !</h1>
      <ul class="mt-4 space-y-2 text-sm">
        <li class="flex gap-2"><Icon name="lucide:check" class="size-5 text-forest-600" aria-hidden="true" /> 14 catégories créées (Alimentation, Logement, Salaire…)</li>
        <li class="flex gap-2"><Icon name="lucide:check" class="size-5 text-forest-600" aria-hidden="true" /> Compte « {{ form.account_name }} » en {{ form.currency }}</li>
        <li class="flex gap-2"><Icon name="lucide:keyboard" class="size-5 text-forest-600" aria-hidden="true" /> Astuce : appuyez sur <kbd class="rounded bg-slate-100 px-1.5 font-semibold dark:bg-night-line">N</kbd> pour ajouter une transaction.</li>
      </ul>
      <div class="mt-8 flex gap-3">
        <BaseButton variant="secondary" size="lg" @click="step = 2">Retour</BaseButton>
        <BaseButton class="flex-1" size="lg" :loading="loading" @click="finish">Accéder à mon tableau de bord</BaseButton>
      </div>
    </section>
  </div>
</template>
