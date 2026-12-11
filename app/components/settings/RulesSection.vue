<script setup lang="ts">
/** Règles de catégorisation automatique : mot-clé du libellé → catégorie (IMP-03). */
interface Rule { id: number, keyword: string, category_id: number, category?: { id: number, name: string, color: string, icon: string, type: string } }
const api = useApi()
const toast = useToast()
const data = useDataStore()

const rules = ref<Rule[]>([])
const form = reactive({ keyword: '', type: 'expense' as 'expense' | 'income', category_id: null as number | null, error: '' })
async function load() {
  try { rules.value = (await api.get<{ data: Rule[] }>('/categorization-rules')).data }
  catch { /* ignore */ }
}
onMounted(async () => { await data.ensure(); load() })
async function add() {
  form.error = ''
  if (!form.keyword.trim() || !form.category_id) return
  try {
    await api.post('/categorization-rules', { keyword: form.keyword.trim(), category_id: form.category_id })
    form.keyword = ''
    load()
  }
  catch (e: any) { form.error = e.message }
}
async function remove(r: Rule) {
  try { await api.del(`/categorization-rules/${r.id}`); load() }
  catch (e: any) { toast.error(e.message) }
}
</script>

<template>
  <BaseCard title="Règles de catégorisation" subtitle="Lors d'un import, un libellé contenant le mot-clé reçoit automatiquement la catégorie.">
      <form class="grid gap-3 sm:grid-cols-[1fr_auto_1fr_auto] sm:items-end" @submit.prevent="add">
        <BaseInput v-model="form.keyword" label="Si le libellé contient" placeholder="CARREFOUR" maxlength="100" :error="form.error" />
        <BaseSelect v-model="form.type" label="Type" :options="[{ value: 'expense', label: 'Dépense' }, { value: 'income', label: 'Revenu' }]" @change="form.category_id = null" />
        <CategoryPicker v-model="form.category_id" :type="form.type" label="Alors catégorie" />
        <BaseButton type="submit" icon="lucide:plus" :disabled="!form.keyword || !form.category_id">Ajouter</BaseButton>
      </form>
      <ul v-if="rules.length" class="mt-5 divide-y divide-slate-100 rounded-lg border border-slate-100 dark:divide-night-line dark:border-night-line">
        <li v-for="r in rules" :key="r.id" class="flex items-center gap-3 px-4 py-2.5 text-sm">
          <code class="rounded bg-slate-100 px-1.5 py-0.5 text-xs dark:bg-night-line">{{ r.keyword }}</code>
          <Icon name="lucide:arrow-right" class="size-4 text-slate-400" aria-hidden="true" />
          <span class="flex flex-1 items-center gap-1.5"><span class="size-2.5 rounded-full" :style="{ backgroundColor: r.category?.color }" />{{ r.category?.name }}</span>
          <BaseButton size="sm" variant="ghost" icon="lucide:trash-2" class="!text-red-600" :aria-label="`Supprimer la règle ${r.keyword}`" @click="remove(r)" />
        </li>
      </ul>
      <p v-else class="mt-4 text-sm muted">Aucune règle pour l'instant.</p>
  </BaseCard>
</template>
