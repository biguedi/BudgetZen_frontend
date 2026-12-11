<script setup lang="ts">
import type { Transaction } from '~/types'

const props = defineProps<{ transaction: Transaction, selectable?: boolean, selected?: boolean, compact?: boolean }>()
defineEmits<{ toggle: [], edit: [], duplicate: [], remove: [] }>()

const t = computed(() => props.transaction)
const isSplit = computed(() => (t.value.splits?.length ?? 0) > 1)
const title = computed(() => {
  if (t.value.description) return t.value.description
  if (t.value.type === 'transfer') return t.value.transfer_direction === 'out' ? 'Virement sortant' : 'Virement entrant'
  return t.value.category?.name || 'Sans catégorie'
})
const icon = computed(() => (t.value.type === 'transfer' ? 'lucide:arrow-left-right' : isSplit.value ? 'lucide:split' : t.value.category?.icon))
const color = computed(() => (t.value.type === 'transfer' ? '#3B8080' : isSplit.value ? '#B095CF' : t.value.category?.color))
</script>

<template>
  <div class="group flex items-center gap-3 px-4 py-3 transition hover:bg-slate-50 dark:hover:bg-night-line/40" :class="{ 'bg-forest-50/70 dark:bg-leaf/5': selected }">
    <label v-if="selectable" class="grid size-6 shrink-0 cursor-pointer place-items-center">
      <input type="checkbox" class="size-4 accent-forest-600" :checked="selected" :aria-label="`Sélectionner ${title}`" @change="$emit('toggle')">
    </label>
    <NuxtLink :to="`/transactions/${t.id}`" class="flex min-w-0 flex-1 items-center gap-3" :aria-label="`Détail : ${title}`">
      <CategoryIcon :icon="icon" :color="color" :size="compact ? 'sm' : 'md'" />
      <div class="min-w-0 flex-1">
        <p class="truncate text-sm font-semibold">{{ title }}</p>
        <p class="flex items-center gap-1.5 truncate text-xs muted">
          <span v-if="t.type !== 'transfer'">{{ isSplit ? 'Fractionnée' : (t.category?.name || 'Sans catégorie') }}</span>
          <span v-else>{{ t.account?.name }}</span>
          <template v-if="t.account && t.type !== 'transfer'"><span aria-hidden="true">·</span><span>{{ t.account.name }}</span></template>
          <template v-if="t.place"><span aria-hidden="true">·</span><Icon name="lucide:map-pin" class="size-3" aria-hidden="true" /><span>{{ t.place }}</span></template>
          <Icon v-if="t.recurring_id" name="lucide:repeat" class="size-3" aria-label="Récurrente" />
          <Icon v-if="t.has_attachment" name="lucide:paperclip" class="size-3" aria-label="Pièce jointe" />
        </p>
        <div v-if="!compact && t.tags?.length" class="mt-1 flex flex-wrap gap-1">
          <span v-for="tag in t.tags" :key="tag.id" class="chip !px-2 !py-0 text-[10px]" :style="{ backgroundColor: `${tag.color}22`, color: tag.color }">#{{ tag.name }}</span>
        </div>
      </div>
      <AmountDisplay :amount="t.amount" :type="t.type" :direction="t.transfer_direction" :currency="t.account?.currency" size="sm" />
    </NuxtLink>
    <div v-if="!compact" class="hidden shrink-0 items-center gap-0.5 opacity-0 transition group-hover:opacity-100 group-focus-within:opacity-100 sm:flex">
      <button v-if="t.type !== 'transfer'" type="button" class="grid size-8 place-items-center rounded-md text-slate-500 hover:bg-white hover:text-slate-900 dark:hover:bg-night-line" aria-label="Modifier" title="Modifier" @click="$emit('edit')"><Icon name="lucide:pencil" class="size-4" /></button>
      <button v-if="t.type !== 'transfer'" type="button" class="grid size-8 place-items-center rounded-md text-slate-500 hover:bg-white hover:text-slate-900 dark:hover:bg-night-line" aria-label="Dupliquer" title="Dupliquer" @click="$emit('duplicate')"><Icon name="lucide:copy" class="size-4" /></button>
      <button type="button" class="grid size-8 place-items-center rounded-md text-slate-500 hover:bg-white hover:text-red-600 dark:hover:bg-night-line" aria-label="Supprimer" title="Supprimer" @click="$emit('remove')"><Icon name="lucide:trash-2" class="size-4" /></button>
    </div>
  </div>
</template>
