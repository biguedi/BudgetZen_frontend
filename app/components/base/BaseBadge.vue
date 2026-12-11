<script setup lang="ts">
withDefaults(defineProps<{ color?: 'green' | 'red' | 'amber' | 'slate' | 'plum' | 'teal', icon?: string }>(), { color: 'slate' })
</script>

<template>
  <span
    class="chip"
    :class="{
      green: 'bg-forest-50 text-forest-700 dark:bg-leaf/10 dark:text-leaf',
      red: 'bg-red-50 text-red-700 dark:bg-red-500/10 dark:text-red-400',
      amber: 'bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400',
      slate: 'bg-slate-100 text-slate-700 dark:bg-night-line dark:text-slate-300',
      plum: 'bg-plum-100 text-plum-700 dark:bg-lavender/15 dark:text-lavender',
      teal: 'bg-teal/10 text-teal dark:bg-lagoon/20 dark:text-teal-200',
    }[color]"
  >
    <Icon v-if="icon" :name="icon" class="size-3.5" aria-hidden="true" />
    <slot />
  </span>
</template>
