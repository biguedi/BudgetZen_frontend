<script setup lang="ts">
const props = defineProps<{
  label: string
  value: number
  change?: number | null
  icon: string
  tone?: 'forest' | 'red' | 'emerald' | 'plum' | 'teal'
  invertChange?: boolean
  currency?: string
}>()
const { format, percent } = useMoney()
const changeGood = computed(() => props.change == null ? null : (props.invertChange ? props.change <= 0 : props.change >= 0))
</script>

<template>
  <div class="card p-4 sm:p-5">
    <div class="flex items-start justify-between gap-2">
      <p class="text-sm font-medium muted">{{ label }}</p>
      <span
        class="grid size-9 place-items-center rounded-lg"
        :class="{
          forest: 'bg-forest-50 text-forest-600 dark:bg-leaf/10 dark:text-leaf',
          red: 'bg-red-50 text-red-600 dark:bg-red-500/10 dark:text-red-400',
          emerald: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400',
          plum: 'bg-plum-100 text-plum-600 dark:bg-lavender/15 dark:text-lavender',
          teal: 'bg-teal/10 text-teal dark:bg-lagoon/20 dark:text-teal-300',
        }[tone || 'forest']"
        aria-hidden="true"
      >
        <Icon :name="icon" class="size-5" />
      </span>
    </div>
    <p class="tabular mt-2 font-display text-xl font-extrabold sm:text-2xl">{{ format(value, currency) }}</p>
    <p v-if="change !== undefined" class="mt-1 flex items-center gap-1 text-xs">
      <template v-if="change !== null">
        <span class="inline-flex items-center gap-0.5 font-semibold" :class="changeGood ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'">
          <Icon :name="change >= 0 ? 'lucide:arrow-up-right' : 'lucide:arrow-down-right'" class="size-3.5" aria-hidden="true" />
          {{ change >= 0 ? '+' : '' }}{{ percent(change, 1) }}
        </span>
        <span class="muted">vs mois précédent</span>
      </template>
      <span v-else class="muted">Pas de comparaison disponible</span>
    </p>
  </div>
</template>
