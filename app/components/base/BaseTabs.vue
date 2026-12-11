<script setup lang="ts">
const model = defineModel<string>()
defineProps<{ tabs: { value: string, label: string, icon?: string, count?: number }[] }>()
</script>

<template>
  <div class="scrollbar-thin -mx-1 flex gap-1 overflow-x-auto px-1" role="tablist">
    <button
      v-for="t in tabs"
      :key="t.value"
      type="button"
      role="tab"
      :aria-selected="model === t.value"
      class="flex min-h-10 shrink-0 items-center gap-2 rounded-lg px-3.5 text-sm font-medium transition"
      :class="model === t.value ? 'bg-white text-forest-700 shadow-sm ring-1 ring-slate-200 dark:bg-night-card dark:text-leaf dark:ring-night-line' : 'text-slate-600 hover:bg-white/60 dark:text-slate-400 dark:hover:bg-night-card/60'"
      @click="model = t.value"
    >
      <Icon v-if="t.icon" :name="t.icon" class="size-4" aria-hidden="true" />
      {{ t.label }}
      <span v-if="t.count !== undefined" class="rounded-full bg-slate-100 px-1.5 text-xs dark:bg-night-line">{{ t.count }}</span>
    </button>
  </div>
</template>
