<script setup lang="ts">
const model = defineModel<number[]>({ default: () => [] })
const props = defineProps<{ label: string, options: { value: number, label: string, color?: string, depth?: number }[], icon?: string }>()
const open = ref(false)
const root = ref<HTMLElement | null>(null)
const summary = computed(() => {
  if (!model.value.length) return props.label
  if (model.value.length === 1) return props.options.find(o => o.value === model.value[0])?.label ?? props.label
  return `${props.label} (${model.value.length})`
})
function toggle(v: number) {
  model.value = model.value.includes(v) ? model.value.filter(x => x !== v) : [...model.value, v]
}
function onDoc(e: MouseEvent) { if (open.value && root.value && !root.value.contains(e.target as Node)) open.value = false }
onMounted(() => document.addEventListener('click', onDoc))
onBeforeUnmount(() => document.removeEventListener('click', onDoc))
</script>

<template>
  <div ref="root" class="relative">
    <button
      type="button"
      class="flex min-h-10 w-full items-center gap-2 rounded-lg border px-3 text-sm transition"
      :class="model.length ? 'border-forest-600 bg-forest-50 text-forest-700 dark:border-leaf dark:bg-leaf/10 dark:text-leaf' : 'border-slate-300 bg-white dark:border-night-line dark:bg-night'"
      :aria-expanded="open"
      aria-haspopup="listbox"
      @click="open = !open"
      @keydown.escape="open = false"
    >
      <Icon v-if="icon" :name="icon" class="size-4 shrink-0" aria-hidden="true" />
      <span class="flex-1 truncate text-left">{{ summary }}</span>
      <Icon name="lucide:chevron-down" class="size-4 shrink-0 opacity-60" aria-hidden="true" />
    </button>
    <div v-if="open" class="absolute left-0 z-30 mt-1 w-64 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl dark:border-night-line dark:bg-night-card" role="listbox" :aria-label="label" aria-multiselectable="true">
      <div class="scrollbar-thin max-h-64 overflow-y-auto py-1">
        <label v-for="o in options" :key="o.value" class="flex cursor-pointer items-center gap-2.5 px-3 py-2 text-sm hover:bg-slate-50 dark:hover:bg-night-line" :class="{ 'pl-7': o.depth }">
          <input type="checkbox" class="size-4 accent-forest-600" :checked="model.includes(o.value)" @change="toggle(o.value)">
          <span v-if="o.color" class="size-2.5 shrink-0 rounded-full" :style="{ backgroundColor: o.color }" aria-hidden="true" />
          <span class="truncate">{{ o.label }}</span>
        </label>
        <p v-if="!options.length" class="px-3 py-2 text-sm muted">Aucun élément</p>
      </div>
      <div v-if="model.length" class="border-t border-slate-100 px-3 py-2 dark:border-night-line">
        <button type="button" class="text-xs link" @click="model = []">Effacer la sélection</button>
      </div>
    </div>
  </div>
</template>
