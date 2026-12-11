<script setup lang="ts">
import { currentMonth, monthLabel, shiftMonth } from '~/utils/dates'
/** Sélecteur de mois avec flèches précédent / suivant (DASH-08). */
const model = defineModel<string>({ required: true })
const user = useCurrentUser()
const isCurrent = computed(() => model.value >= currentMonth())
</script>

<template>
  <div class="inline-flex items-center rounded-xl border border-slate-200 bg-white p-1 dark:border-night-line dark:bg-night-card">
    <button type="button" class="grid size-9 place-items-center rounded-lg hover:bg-slate-100 dark:hover:bg-night-line" aria-label="Mois précédent" @click="model = shiftMonth(model, -1)">
      <Icon name="lucide:chevron-left" class="size-5" />
    </button>
    <span class="min-w-32 px-2 text-center text-sm font-semibold" aria-live="polite">{{ monthLabel(model, user?.locale) }}</span>
    <button type="button" class="grid size-9 place-items-center rounded-lg hover:bg-slate-100 disabled:opacity-40 dark:hover:bg-night-line" aria-label="Mois suivant" :disabled="isCurrent" @click="model = shiftMonth(model, 1)">
      <Icon name="lucide:chevron-right" class="size-5" />
    </button>
  </div>
</template>
