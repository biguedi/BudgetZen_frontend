<script setup lang="ts">
import { PALETTE } from '~/utils/constants'
const model = defineModel<string>({ default: '#086313' })
defineProps<{ label?: string }>()
</script>

<template>
  <fieldset>
    <legend v-if="label" class="label">{{ label }}</legend>
    <div class="flex flex-wrap items-center gap-2">
      <button
        v-for="c in PALETTE"
        :key="c"
        type="button"
        class="grid size-8 place-items-center rounded-full ring-offset-2 transition dark:ring-offset-night-card"
        :class="model?.toLowerCase() === c.toLowerCase() ? 'ring-2 ring-slate-900 dark:ring-white' : 'hover:scale-110'"
        :style="{ backgroundColor: c }"
        :aria-label="`Couleur ${c}`"
        :aria-pressed="model?.toLowerCase() === c.toLowerCase()"
        @click="model = c"
      >
        <Icon v-if="model?.toLowerCase() === c.toLowerCase()" name="lucide:check" class="size-4 text-white mix-blend-difference" />
      </button>
      <label class="relative grid size-8 cursor-pointer place-items-center rounded-full border border-dashed border-slate-300 dark:border-night-line" title="Couleur personnalisée">
        <Icon name="lucide:pipette" class="size-4 text-slate-500" aria-hidden="true" />
        <input v-model="model" type="color" class="absolute inset-0 cursor-pointer opacity-0" aria-label="Couleur personnalisée">
      </label>
    </div>
  </fieldset>
</template>
