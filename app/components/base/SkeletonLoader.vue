<script setup lang="ts">
withDefaults(defineProps<{ lines?: number, variant?: 'list' | 'cards' | 'block' }>(), { lines: 5, variant: 'list' })
</script>

<template>
  <div class="animate-pulse" aria-busy="true" aria-label="Chargement…">
    <div v-if="variant === 'list'" class="space-y-3">
      <div v-for="i in lines" :key="i" class="flex items-center gap-3">
        <div class="size-10 rounded-xl bg-slate-200 dark:bg-night-line" />
        <div class="flex-1 space-y-2">
          <div class="h-3 w-1/2 rounded bg-slate-200 dark:bg-night-line" />
          <div class="h-2.5 w-1/3 rounded bg-slate-100 dark:bg-night-line/60" />
        </div>
        <div class="h-3 w-16 rounded bg-slate-200 dark:bg-night-line" />
      </div>
    </div>
    <div v-else-if="variant === 'cards'" class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <div v-for="i in lines" :key="i" class="h-36 rounded-xl bg-slate-200 dark:bg-night-line" />
    </div>
    <div v-else class="h-48 rounded-xl bg-slate-200 dark:bg-night-line" />
  </div>
</template>
