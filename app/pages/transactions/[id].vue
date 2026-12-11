<script setup lang="ts">
import type { Transaction } from '~/types'

definePageMeta({ middleware: 'auth' })

/** Détail d'une transaction (TRX-03, 07, 08, 09). */
const route = useRoute()
const api = useApi()
const ui = useUiStore()
const data = useDataStore()
const toast = useToast()
const { confirm } = useConfirm()
const { format } = useMoney()
const { formatDate, relative } = useDateFormat()

const tx = ref<Transaction | null>(null)
const loading = ref(true)
const error = ref<string | null>(null)
const notFound = ref(false)

async function load() {
  error.value = null
  try { tx.value = (await api.get<{ data: Transaction }>(`/transactions/${route.params.id}`)).data }
  catch (e: any) { if (e.status === 404) notFound.value = true; else error.value = e.message }
  finally { loading.value = false }
}
onMounted(load)
watch(() => data.version, load)

const typeLabel = computed(() => ({ expense: 'Dépense', income: 'Revenu', transfer: 'Virement' })[tx.value?.type ?? 'expense'])

async function destroy() {
  if (!tx.value) return
  const ok = await confirm({ title: 'Supprimer cette transaction ?', message: tx.value.transfer_id ? 'Les deux mouvements du virement seront supprimés.' : 'Cette action est définitive.', confirmLabel: 'Supprimer', danger: true })
  if (!ok) return
  try {
    await api.del(`/transactions/${tx.value.id}`)
    data.touch()
    toast.success('Transaction supprimée.')
    navigateTo('/transactions')
  }
  catch (e: any) { toast.error(e.message) }
}

async function downloadAttachment() {
  if (!tx.value) return
  try { await api.download(`/transactions/${tx.value.id}/attachment`, {}, tx.value.attachment_name || 'justificatif') }
  catch (e: any) { toast.error(e.message) }
}
async function removeAttachment() {
  if (!tx.value || !(await confirm({ title: 'Retirer le justificatif ?', confirmLabel: 'Retirer', danger: true }))) return
  try { await api.del(`/transactions/${tx.value.id}/attachment`); await load(); toast.success('Justificatif retiré.') }
  catch (e: any) { toast.error(e.message) }
}
</script>

<template>
  <div class="mx-auto max-w-2xl">
    <NuxtLink to="/transactions" class="mb-4 inline-flex items-center gap-1.5 text-sm muted hover:text-slate-900 dark:hover:text-white">
      <Icon name="lucide:arrow-left" class="size-4" /> Retour aux transactions
    </NuxtLink>

    <SkeletonLoader v-if="loading" variant="block" />
    <div v-else-if="notFound" class="card"><EmptyState icon="lucide:file-question" title="Transaction introuvable" description="Elle a peut-être été supprimée." action-label="Voir mes transactions" @action="navigateTo('/transactions')" /></div>
    <ErrorState v-else-if="error" :message="error" @retry="load" />

    <div v-else-if="tx" class="card overflow-hidden">
      <div class="flex flex-col items-center gap-3 border-b border-slate-100 px-6 py-8 text-center dark:border-night-line">
        <CategoryIcon :icon="tx.type === 'transfer' ? 'lucide:arrow-left-right' : tx.category?.icon" :color="tx.type === 'transfer' ? '#3B7A77' : tx.category?.color" size="lg" />
        <BaseBadge :color="tx.type === 'income' ? 'green' : tx.type === 'expense' ? 'red' : 'teal'">{{ typeLabel }}</BaseBadge>
        <AmountDisplay :amount="tx.amount" :type="tx.type" :direction="tx.transfer_direction" :currency="tx.account?.currency" size="xl" />
        <h1 class="font-display text-xl font-bold">{{ tx.description || tx.category?.name || typeLabel }}</h1>
        <p class="text-sm muted">{{ formatDate(tx.date, 'EEEE d MMMM yyyy') }}</p>
      </div>

      <dl class="divide-y divide-slate-100 text-sm dark:divide-night-line">
        <div v-if="tx.type !== 'transfer'" class="flex justify-between gap-4 px-6 py-3"><dt class="muted">Catégorie</dt><dd class="font-medium">{{ tx.category?.name || 'Sans catégorie' }}</dd></div>
        <div class="flex justify-between gap-4 px-6 py-3"><dt class="muted">Compte</dt><dd class="font-medium">{{ tx.account?.name }}</dd></div>
        <div v-if="tx.counterpart_account" class="flex justify-between gap-4 px-6 py-3"><dt class="muted">{{ tx.transfer_direction === 'out' ? 'Vers' : 'Depuis' }}</dt><dd class="font-medium">{{ tx.counterpart_account.name }}</dd></div>
        <div v-if="tx.place" class="flex justify-between gap-4 px-6 py-3"><dt class="muted">Lieu / commerçant</dt><dd class="font-medium">{{ tx.place }}</dd></div>
        <div v-if="tx.tags?.length" class="flex justify-between gap-4 px-6 py-3"><dt class="muted">Étiquettes</dt><dd class="flex flex-wrap justify-end gap-1"><span v-for="t in tx.tags" :key="t.id" class="chip">#{{ t.name }}</span></dd></div>
        <div v-if="tx.recurring_id" class="flex justify-between gap-4 px-6 py-3"><dt class="muted">Origine</dt><dd><NuxtLink to="/recurring" class="link">Transaction récurrente</NuxtLink></dd></div>
        <div v-if="tx.splits?.length" class="px-6 py-3">
          <dt class="mb-2 muted">Répartition</dt>
          <dd><ul class="space-y-1.5"><li v-for="s in tx.splits" :key="s.id" class="flex items-center gap-2"><span class="size-2.5 rounded-full" :style="{ backgroundColor: s.category?.color || '#94a3b8' }" /><span class="flex-1">{{ s.category?.name || 'Sans catégorie' }}</span><span class="tabular font-semibold">{{ format(s.amount, tx.account?.currency) }}</span></li></ul></dd>
        </div>
        <div v-if="tx.note" class="px-6 py-3"><dt class="mb-1 muted">Note</dt><dd class="whitespace-pre-line">{{ tx.note }}</dd></div>
        <div v-if="tx.has_attachment" class="flex items-center justify-between gap-4 px-6 py-3">
          <dt class="muted">Justificatif</dt>
          <dd class="flex items-center gap-2">
            <button type="button" class="inline-flex items-center gap-1.5 link" @click="downloadAttachment"><Icon name="lucide:paperclip" class="size-4" />{{ tx.attachment_name || 'Télécharger' }}</button>
            <button type="button" class="grid size-8 place-items-center rounded text-red-600 hover:bg-red-50 dark:hover:bg-red-500/10" aria-label="Retirer le justificatif" @click="removeAttachment"><Icon name="lucide:x" class="size-4" /></button>
          </dd>
        </div>
        <div class="flex justify-between gap-4 px-6 py-3 text-xs"><dt class="muted">Modifiée</dt><dd class="muted">{{ relative(tx.updated_at) }}</dd></div>
      </dl>

      <div class="flex flex-wrap justify-end gap-2 border-t border-slate-100 bg-slate-50/60 px-6 py-4 dark:border-night-line dark:bg-night/40">
        <BaseButton variant="ghost" icon="lucide:trash-2" class="!text-red-600" @click="destroy">Supprimer</BaseButton>
        <BaseButton v-if="tx.type !== 'transfer'" variant="secondary" icon="lucide:copy" @click="ui.openDuplicateTransaction(tx)">Dupliquer</BaseButton>
        <BaseButton v-if="tx.type !== 'transfer'" icon="lucide:pencil" @click="ui.openEditTransaction(tx)">Modifier</BaseButton>
      </div>
    </div>
  </div>
</template>
