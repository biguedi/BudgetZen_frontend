<script setup lang="ts">
import type { Account } from '~/types'

definePageMeta({ middleware: 'auth' })

/** Comptes : soldes, total consolidé, virements, archivage (module 5.3). */
const data = useDataStore()
const ui = useUiStore()
const api = useApi()
const toast = useToast()
const { confirm } = useConfirm()
const { format } = useMoney()
const user = useCurrentUser()

const loading = ref(true)
const error = ref<string | null>(null)
async function load() {
  error.value = null
  try { await data.fetchAccounts() }
  catch (e: any) { error.value = e.message }
  finally { loading.value = false }
}
onMounted(load)

const showArchived = ref(false)
const active = computed(() => data.accounts.filter(a => !a.is_archived))
const archived = computed(() => data.accounts.filter(a => a.is_archived))

const formOpen = ref(false)
const editing = ref<Account | null>(null)
function openForm(a: Account | null = null) { editing.value = a; formOpen.value = true }

async function toggleArchive(a: Account) {
  try {
    await api.put(`/accounts/${a.id}`, { is_archived: !a.is_archived })
    await data.fetchAccounts()
    data.touch()
    toast.success(a.is_archived ? 'Compte réactivé.' : 'Compte archivé : il n\'apparaît plus dans les formulaires.')
  }
  catch (e: any) { toast.error(e.message) }
}

async function remove(a: Account) {
  if (!(await confirm({ title: `Supprimer « ${a.name} » ?`, message: 'Cette action est définitive.', confirmLabel: 'Supprimer', danger: true }))) return
  try {
    await api.del(`/accounts/${a.id}`)
  }
  catch (e: any) {
    if (e.status !== 409) return toast.error(e.message)
    const force = await confirm({ title: 'Ce compte contient des transactions', message: `${e.message}`, confirmLabel: 'Tout supprimer', danger: true })
    if (!force) return
    try { await api.del(`/accounts/${a.id}?force=1`) }
    catch (err: any) { return toast.error(err.message) }
  }
  await data.fetchAccounts()
  data.touch()
  toast.success('Compte supprimé.')
}
</script>

<template>
  <div>
    <PageTitle :title="$t('nav.accounts')" subtitle="Vos comptes bancaires, espèces et cartes.">
      <template #actions>
        <BaseButton variant="secondary" icon="lucide:arrow-left-right" :disabled="active.length < 2" @click="ui.transferOpen = true">Virement</BaseButton>
        <BaseButton icon="lucide:plus" @click="openForm()">Nouveau compte</BaseButton>
      </template>
    </PageTitle>

    <ErrorState v-if="error" :message="error" @retry="load" />
    <SkeletonLoader v-else-if="loading && !data.accounts.length" variant="cards" />
    <template v-else>
      <!-- Solde total consolidé (CPT-03) -->
      <div class="mb-6 overflow-hidden rounded-2xl bg-gradient-to-br from-plum to-teal p-6 text-white shadow-lg">
        <p class="text-sm text-white/75">Patrimoine total ({{ user?.currency }})</p>
        <p class="tabular mt-1 font-display text-3xl font-extrabold sm:text-4xl">{{ format(data.totalBalance) }}</p>
        <p class="mt-2 text-sm text-white/75">{{ active.length }} compte(s) actif(s) · les soldes en devise étrangère sont convertis au taux du jour.</p>
      </div>

      <div v-if="!active.length" class="card"><EmptyState icon="lucide:wallet" title="Aucun compte actif" description="Créez un compte pour commencer à suivre vos finances." action-label="Créer un compte" @action="openForm()" /></div>
      <div v-else class="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <AccountCard v-for="a in active" :key="a.id" :account="a" @edit="openForm(a)" @archive="toggleArchive(a)" @remove="remove(a)" />
      </div>

      <section v-if="archived.length" class="mt-8">
        <button type="button" class="flex items-center gap-2 text-sm font-semibold muted hover:text-slate-900 dark:hover:text-white" :aria-expanded="showArchived" @click="showArchived = !showArchived">
          <Icon :name="showArchived ? 'lucide:chevron-down' : 'lucide:chevron-right'" class="size-4" /> Comptes archivés ({{ archived.length }})
        </button>
        <div v-if="showArchived" class="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <AccountCard v-for="a in archived" :key="a.id" :account="a" @edit="openForm(a)" @archive="toggleArchive(a)" @remove="remove(a)" />
        </div>
      </section>
    </template>

    <AccountForm v-model:open="formOpen" :account="editing" />
  </div>
</template>
