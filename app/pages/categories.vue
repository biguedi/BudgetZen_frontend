<script setup lang="ts">
import type { Category, Tag } from '~/types'
import { PALETTE } from '~/utils/constants'

definePageMeta({ middleware: 'auth' })

/** Catégories (5.5) : par type, sous-catégories, réorganisation, suppression avec remplacement ; étiquettes (TRX-05). */
const data = useDataStore()
const api = useApi()
const toast = useToast()
const { confirm } = useConfirm()
const { save, remove, reorder } = useCategories()

const tab = ref<'expense' | 'income' | 'tags'>('expense')
const loading = ref(true)
const error = ref<string | null>(null)
async function load() {
  error.value = null
  try { await Promise.all([data.fetchCategories(), data.fetchTags()]) }
  catch (e: any) { error.value = e.message }
  finally { loading.value = false }
}
onMounted(load)

const tabs = computed(() => [
  { value: 'expense', label: 'Dépenses', icon: 'lucide:arrow-up-right', count: data.categories.filter(c => c.type === 'expense').length },
  { value: 'income', label: 'Revenus', icon: 'lucide:arrow-down-left', count: data.categories.filter(c => c.type === 'income').length },
  { value: 'tags', label: 'Étiquettes', icon: 'lucide:hash', count: data.tags.length },
])

const roots = computed(() => tab.value === 'tags' ? [] : data.categories.filter(c => c.type === tab.value && !c.parent_id).sort((a, b) => a.position - b.position))
const childrenOf = (id: number) => data.categories.filter(c => c.parent_id === id).sort((a, b) => a.position - b.position)

// Formulaire
const formOpen = ref(false)
const editing = ref<Category | null>(null)
const presetParent = ref<number | null>(null)
function openForm(c: Category | null = null, parentId: number | null = null) {
  editing.value = c
  presetParent.value = parentId
  formOpen.value = true
}

// Réorganisation par glisser-déposer (CAT-04) + boutons accessibles au clavier
const dragId = ref<number | null>(null)
async function persistOrder(list: Category[]) {
  try { await reorder(list.map(c => c.id)) }
  catch (e: any) { toast.error(e.message) }
}
function onDrop(target: Category) {
  const src = dragId.value
  dragId.value = null
  if (!src || src === target.id) return
  const list = [...roots.value]
  const from = list.findIndex(c => c.id === src)
  const to = list.findIndex(c => c.id === target.id)
  if (from < 0 || to < 0) return
  const [moved] = list.splice(from, 1)
  list.splice(to, 0, moved!)
  persistOrder(list)
}
function move(c: Category, delta: number) {
  const list = [...roots.value]
  const i = list.findIndex(x => x.id === c.id)
  const j = i + delta
  if (j < 0 || j >= list.length) return
  ;[list[i], list[j]] = [list[j]!, list[i]!]
  persistOrder(list)
}

// Suppression avec catégorie de remplacement (CAT-03)
const deleting = ref<Category | null>(null)
const replaceWith = ref<number | null>(null)
const deleteMessage = ref('')
async function askDelete(c: Category) {
  if (!(await confirm({ title: `Supprimer « ${c.name} » ?`, message: 'Les sous-catégories deviendront des catégories principales.', confirmLabel: 'Supprimer', danger: true }))) return
  try { await remove(c.id); toast.success('Catégorie supprimée.') }
  catch (e: any) {
    if (e.status === 422 && e.data?.transactions_count) {
      deleting.value = c
      deleteMessage.value = e.message
      replaceWith.value = null
    }
    else toast.error(e.message)
  }
}
const replacementOptions = computed(() => deleting.value
  ? data.categoriesOf(deleting.value.type).filter(c => c.id !== deleting.value!.id && c.parent_id !== deleting.value!.id).map(c => ({ value: c.id, label: (c.depth ? '— ' : '') + c.name }))
  : [])
async function confirmReplace() {
  if (!deleting.value || !replaceWith.value) return
  try { await remove(deleting.value.id, replaceWith.value); deleting.value = null; toast.success('Catégorie supprimée, transactions réaffectées.') }
  catch (e: any) { toast.error(e.message) }
}

// Étiquettes
const tagForm = reactive<{ open: boolean, tag: Tag | null, name: string, color: string, error: string }>({ open: false, tag: null, name: '', color: PALETTE[0]!, error: '' })
function openTag(t: Tag | null = null) { Object.assign(tagForm, { open: true, tag: t, name: t?.name ?? '', color: t?.color ?? PALETTE[0], error: '' }) }
async function saveTag() {
  tagForm.error = ''
  try {
    const payload = { name: tagForm.name.trim().replace(/^#/, ''), color: tagForm.color }
    tagForm.tag ? await api.put(`/tags/${tagForm.tag.id}`, payload) : await api.post('/tags', payload)
    await data.fetchTags()
    tagForm.open = false
    toast.success('Étiquette enregistrée.')
  }
  catch (e: any) { tagForm.error = e.field?.('name') || e.message }
}
async function deleteTag(t: Tag) {
  if (!(await confirm({ title: `Supprimer #${t.name} ?`, message: 'Elle sera retirée des transactions, qui sont conservées.', confirmLabel: 'Supprimer', danger: true }))) return
  try { await api.del(`/tags/${t.id}`); await data.fetchTags(); data.touch(); toast.success('Étiquette supprimée.') }
  catch (e: any) { toast.error(e.message) }
}
</script>

<template>
  <div>
    <PageTitle :title="$t('nav.categories')" subtitle="Organisez vos dépenses et revenus.">
      <template #actions>
        <BaseButton v-if="tab === 'tags'" icon="lucide:plus" @click="openTag()">Nouvelle étiquette</BaseButton>
        <BaseButton v-else icon="lucide:plus" @click="openForm()">Nouvelle catégorie</BaseButton>
      </template>
    </PageTitle>

    <BaseTabs v-model="tab" :tabs="tabs" class="mb-5" />

    <ErrorState v-if="error" :message="error" @retry="load" />
    <SkeletonLoader v-else-if="loading" />

    <!-- Étiquettes -->
    <div v-else-if="tab === 'tags'" class="card">
      <EmptyState v-if="!data.tags.length" icon="lucide:hash" title="Aucune étiquette" description="Les étiquettes (#vacances, #travail…) permettent un classement transversal." action-label="Créer une étiquette" @action="openTag()" />
      <ul v-else class="divide-y divide-slate-100 dark:divide-night-line">
        <li v-for="t in data.tags" :key="t.id" class="flex items-center gap-3 px-5 py-3">
          <span class="size-3 rounded-full" :style="{ backgroundColor: t.color }" aria-hidden="true" />
          <NuxtLink :to="`/transactions?tag_ids=${t.id}&period=all`" class="flex-1 font-medium hover:underline">#{{ t.name }}</NuxtLink>
          <span class="text-xs muted">{{ t.transactions_count ?? 0 }} transaction(s)</span>
          <BaseButton size="sm" variant="ghost" icon="lucide:pencil" :aria-label="`Modifier #${t.name}`" @click="openTag(t)" />
          <BaseButton size="sm" variant="ghost" icon="lucide:trash-2" class="!text-red-600" :aria-label="`Supprimer #${t.name}`" @click="deleteTag(t)" />
        </li>
      </ul>
    </div>

    <!-- Catégories -->
    <div v-else class="card">
      <EmptyState v-if="!roots.length" icon="lucide:shapes" title="Aucune catégorie" action-label="Créer une catégorie" @action="openForm()" />
      <ul v-else class="divide-y divide-slate-100 dark:divide-night-line">
        <li
          v-for="(c, i) in roots" :key="c.id"
          draggable="true"
          :class="{ 'bg-forest-50/60 dark:bg-leaf/5': dragId && dragId !== c.id }"
          @dragstart="dragId = c.id" @dragend="dragId = null" @dragover.prevent @drop.prevent="onDrop(c)"
        >
          <div class="flex items-center gap-3 px-3 py-3 sm:px-5">
            <Icon name="lucide:grip-vertical" class="size-4 shrink-0 cursor-grab text-slate-400" aria-hidden="true" />
            <CategoryIcon :icon="c.icon" :color="c.color" />
            <div class="min-w-0 flex-1">
              <p class="truncate font-semibold">{{ c.name }}</p>
              <p class="text-xs muted">{{ c.transactions_count ?? 0 }} transaction(s)<span v-if="childrenOf(c.id).length"> · {{ childrenOf(c.id).length }} sous-catégorie(s)</span></p>
            </div>
            <div class="flex items-center">
              <button type="button" class="hidden size-8 place-items-center rounded hover:bg-slate-100 disabled:opacity-30 sm:grid dark:hover:bg-night-line" :disabled="i === 0" :aria-label="`Monter ${c.name}`" @click="move(c, -1)"><Icon name="lucide:arrow-up" class="size-4" /></button>
              <button type="button" class="hidden size-8 place-items-center rounded hover:bg-slate-100 disabled:opacity-30 sm:grid dark:hover:bg-night-line" :disabled="i === roots.length - 1" :aria-label="`Descendre ${c.name}`" @click="move(c, 1)"><Icon name="lucide:arrow-down" class="size-4" /></button>
              <BaseButton size="sm" variant="ghost" icon="lucide:folder-plus" :aria-label="`Ajouter une sous-catégorie à ${c.name}`" @click="openForm(null, c.id)" />
              <BaseButton size="sm" variant="ghost" icon="lucide:pencil" :aria-label="`Modifier ${c.name}`" @click="openForm(c)" />
              <BaseButton size="sm" variant="ghost" icon="lucide:trash-2" class="!text-red-600" :aria-label="`Supprimer ${c.name}`" @click="askDelete(c)" />
            </div>
          </div>
          <ul v-if="childrenOf(c.id).length" class="pb-2">
            <li v-for="s in childrenOf(c.id)" :key="s.id" class="flex items-center gap-3 py-2 pl-14 pr-3 sm:pl-20 sm:pr-5">
              <CategoryIcon :icon="s.icon" :color="s.color" size="sm" />
              <span class="flex-1 truncate text-sm">{{ s.name }} <span class="text-xs muted">· {{ s.transactions_count ?? 0 }}</span></span>
              <BaseButton size="sm" variant="ghost" icon="lucide:pencil" :aria-label="`Modifier ${s.name}`" @click="openForm(s)" />
              <BaseButton size="sm" variant="ghost" icon="lucide:trash-2" class="!text-red-600" :aria-label="`Supprimer ${s.name}`" @click="askDelete(s)" />
            </li>
          </ul>
        </li>
      </ul>
    </div>
    <p v-if="tab !== 'tags' && roots.length > 1" class="mt-3 text-xs muted">Astuce : glissez-déposez les catégories pour changer leur ordre d'affichage.</p>

    <CategoryForm v-if="tab !== 'tags'" v-model:open="formOpen" :category="editing" :type="tab" :parent-id="presetParent" />

    <BaseModal :open="!!deleting" title="Catégorie utilisée" size="sm" @update:open="v => { if (!v) deleting = null }">
      <p class="mb-4 text-sm">{{ deleteMessage }}</p>
      <BaseSelect v-model="replaceWith" label="Réaffecter les transactions à" :options="replacementOptions" placeholder="Choisir une catégorie" />
      <template #footer>
        <BaseButton variant="secondary" @click="deleting = null">Annuler</BaseButton>
        <BaseButton variant="danger" :disabled="!replaceWith" @click="confirmReplace">Supprimer et réaffecter</BaseButton>
      </template>
    </BaseModal>

    <BaseModal v-model:open="tagForm.open" :title="tagForm.tag ? 'Modifier l\'étiquette' : 'Nouvelle étiquette'" size="sm">
      <form id="tag-form" class="space-y-4" @submit.prevent="saveTag">
        <BaseInput v-model="tagForm.name" label="Nom" icon="lucide:hash" :error="tagForm.error" required maxlength="50" />
        <ColorPicker v-model="tagForm.color" label="Couleur" />
      </form>
      <template #footer>
        <BaseButton variant="secondary" @click="tagForm.open = false">Annuler</BaseButton>
        <BaseButton type="submit" form="tag-form">Enregistrer</BaseButton>
      </template>
    </BaseModal>
  </div>
</template>
