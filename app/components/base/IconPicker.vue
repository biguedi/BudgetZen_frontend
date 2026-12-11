<script setup lang="ts">
import { CATEGORY_ICONS } from '~/utils/constants'
const model = defineModel<string>({ default: 'lucide:tag' })
defineProps<{ label?: string, color?: string }>()
</script>

<template>
  <fieldset>
    <legend v-if="label" class="label">{{ label }}</legend>
    <div class="scrollbar-thin grid max-h-40 grid-cols-8 gap-1.5 overflow-y-auto rounded-lg border border-slate-200 p-2 sm:grid-cols-10 dark:border-night-line">
      <button
        v-for="i in CATEGORY_ICONS"
        :key="i"
        type="button"
        class="grid aspect-square place-items-center rounded-lg transition"
        :class="model === i ? 'text-white' : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-night-line'"
        :style="model === i ? { backgroundColor: color || '#086313' } : {}"
        :aria-label="i.replace('lucide:', '')"
        :aria-pressed="model === i"
        @click="model = i"
      >
        <Icon :name="i" class="size-4.5" />
      </button>
    </div>
  </fieldset>
</template>
