<script setup lang="ts">
/** Données personnelles : export complet (PROF-07, RGPD) et suppression du compte (PROF-08). */
const user = useCurrentUser()
const api = useApi()
const toast = useToast()
const data = useDataStore()

const exporting = ref<string | null>(null)
async function exportData(fmt: 'json' | 'csv') {
  exporting.value = fmt
  try { await api.download('/user/export', { format: fmt }, `budgetzen-donnees.${fmt}`) }
  catch (e: any) { toast.error(e.message) }
  finally { exporting.value = null }
}

const del = reactive({ open: false, password: '', confirmation: '', error: '', loading: false })
async function destroy() {
  del.error = ''
  del.loading = true
  try {
    await api.del('/user', user.value?.has_password ? { password: del.password } : { confirmation: del.confirmation })
    user.value = null
    data.reset()
    toast.success('Votre compte et toutes vos données ont été supprimés.')
    await navigateTo('/')
  }
  catch (e: any) { del.error = e.field?.('password') || e.field?.('confirmation') || e.message }
  finally { del.loading = false }
}
</script>

<template>
  <div class="space-y-6">
    <BaseCard title="Exporter mes données" subtitle="Téléchargez l'intégralité de vos données (comptes, transactions, budgets, objectifs…).">
      <div class="flex flex-wrap gap-2">
        <BaseButton variant="secondary" icon="lucide:file-json" :loading="exporting === 'json'" @click="exportData('json')">Tout exporter (JSON)</BaseButton>
        <BaseButton variant="secondary" icon="lucide:file-spreadsheet" :loading="exporting === 'csv'" @click="exportData('csv')">Transactions (CSV)</BaseButton>
      </div>
    </BaseCard>

    <section class="card border-red-200 p-5 dark:border-red-500/30" aria-labelledby="danger-title">
      <h2 id="danger-title" class="font-bold text-red-700 dark:text-red-400">Supprimer mon compte</h2>
      <p class="mt-1 text-sm muted">Toutes vos données seront définitivement effacées. Cette action est irréversible.</p>
      <BaseButton class="mt-4" variant="danger" icon="lucide:trash-2" @click="Object.assign(del, { open: true, password: '', confirmation: '', error: '' })">Supprimer mon compte</BaseButton>
    </section>

    <BaseModal v-model:open="del.open" title="Supprimer définitivement votre compte ?" size="sm">
      <form id="delete-account" class="space-y-3" @submit.prevent="destroy">
        <p class="text-sm">Comptes, transactions, budgets, objectifs, pièces jointes : tout sera supprimé. Pensez à exporter vos données avant.</p>
        <BaseInput v-if="user?.has_password" v-model="del.password" type="password" label="Mot de passe" autocomplete="current-password" :error="del.error" required />
        <BaseInput v-else v-model="del.confirmation" label="Tapez SUPPRIMER pour confirmer" :error="del.error" required />
      </form>
      <template #footer>
        <BaseButton variant="secondary" @click="del.open = false">Annuler</BaseButton>
        <BaseButton type="submit" form="delete-account" variant="danger" :loading="del.loading">Supprimer définitivement</BaseButton>
      </template>
    </BaseModal>
  </div>
</template>
