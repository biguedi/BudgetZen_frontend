<script setup lang="ts">
import type { Category } from '~/types'

/** Création / modification d'une catégorie (CAT-02, 03, 05). */
const open = defineModel<boolean>('open', { default: false })
const props = defineProps<{ category?: Category | null, type: 'expense' | 'income', parentId?: number | null }>()
const data = useDataStore()
const { save } = useCategories()
const toast = useToast()

const form = reactive({ name: '', type: 'expense' as 'expense' | 'income', color: '#3B7A77', icon: 'lucide:tag', parent_id: null as number | null })
const errors = ref<Record<string, string>>({})
const loading = ref(false)

watch(open, (v) => {
  if (!v) return
  errors.value = {}
  const c = props.category
  Object.assign(form, c
    ? { name: c.name, type: c.type, color: c.color, icon: c.icon, parent_id: c.parent_id }
    : { name: '', type: props.type, color: '#3B7A77', icon: 'lucide:tag', parent_id: props.parentId ?? null })
})

const parents = computed(() => data.categories.filter(c => c.type === form.type && !c.parent_id && c.id !== props.category?.id))
const hasChildren = computed(() => !!props.category && data.categories.some(c => c.parent_id === props.category!.id))

async function submit() {
  loading.value = true
  errors.value = {}
  try {
    await save({ ...form }, props.category?.id)
    toast.success(props.category ? 'Catégorie modifiée.' : 'Catégorie créée.')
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
  <BaseModal v-model:open="open" :title="category ? 'Modifier la catégorie' : 'Nouvelle catégorie'">
    <form id="category-form" class="space-y-4" @submit.prevent="submit">
      <div class="flex items-center gap-3 rounded-xl bg-slate-50 p-3 dark:bg-night">
        <CategoryIcon :icon="form.icon" :color="form.color" size="lg" />
        <div>
          <p class="font-semibold">{{ form.name || 'Aperçu' }}</p>
          <p class="text-xs muted">{{ form.type === 'expense' ? 'Dépense' : 'Revenu' }}</p>
        </div>
      </div>
      <BaseInput v-model="form.name" label="Nom" maxlength="50" required :error="errors.name" />
      <div class="grid gap-4 sm:grid-cols-2">
        <BaseSelect v-model="form.type" label="Type" :disabled="!!category?.transactions_count" :options="[{ value: 'expense', label: 'Dépense' }, { value: 'income', label: 'Revenu' }]" :error="errors.type" />
        <BaseSelect v-model="form.parent_id" label="Catégorie parente" :disabled="hasChildren" :error="errors.parent_id">
          <option :value="null">Aucune (catégorie principale)</option>
          <option v-for="p in parents" :key="p.id" :value="p.id">{{ p.name }}</option>
        </BaseSelect>
      </div>
      <ColorPicker v-model="form.color" label="Couleur" />
      <IconPicker v-model="form.icon" label="Icône" :color="form.color" />
    </form>
    <template #footer>
      <BaseButton variant="secondary" @click="open = false">Annuler</BaseButton>
      <BaseButton type="submit" form="category-form" :loading="loading">{{ category ? 'Enregistrer' : 'Créer' }}</BaseButton>
    </template>
  </BaseModal>
</template>
