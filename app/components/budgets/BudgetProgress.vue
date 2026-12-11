<script setup lang="ts">
import type { BudgetStatus } from '~/types'

/** Barre de progression d'un budget (BUD-02, BUD-03). */
const props = defineProps<{ status: BudgetStatus, compact?: boolean, currency?: string }>()
const { format, percent } = useMoney()
const label = computed(() => (props.status.level === 'red' ? 'Dépassé' : props.status.level === 'orange' ? 'Attention' : 'Dans les clous'))
</script>

<template>
  <div>
    <div class="flex items-baseline justify-between gap-2 text-sm">
      <span class="tabular"><strong>{{ format(status.spent, currency) }}</strong> <span class="muted">/ {{ format(status.limit, currency) }}</span></span>
      <span class="tabular inline-flex items-center gap-1 text-xs font-semibold" :class="{ red: 'text-red-600 dark:text-red-400', orange: 'text-amber-600 dark:text-amber-400', green: 'text-forest-600 dark:text-leaf' }[status.level]">
        <Icon :name="status.level === 'red' ? 'lucide:octagon-alert' : status.level === 'orange' ? 'lucide:triangle-alert' : 'lucide:circle-check'" class="size-3.5" aria-hidden="true" />
        {{ percent(status.percent) }}<span class="sr-only"> — {{ label }}</span>
      </span>
    </div>
    <div class="mt-2 h-2.5 overflow-hidden rounded-full bg-slate-100 dark:bg-night-line" role="progressbar" :aria-valuenow="Math.round(status.percent)" aria-valuemin="0" aria-valuemax="100" :aria-label="`Budget consommé à ${Math.round(status.percent)} %`">
      <div class="h-full rounded-full transition-all duration-500" :class="budgetColor(status.level)" :style="{ width: `${Math.min(100, status.percent)}%` }" />
    </div>
    <div v-if="!compact" class="mt-2 flex flex-wrap justify-between gap-x-4 gap-y-1 text-xs muted">
      <span>{{ status.remaining >= 0 ? 'Reste' : 'Dépassement' }} : <strong class="tabular" :class="status.remaining < 0 ? 'text-red-600' : 'text-slate-700 dark:text-slate-200'">{{ format(Math.abs(status.remaining), currency) }}</strong></span>
      <span v-if="status.days_left > 0 && status.remaining > 0">soit <strong class="tabular text-slate-700 dark:text-slate-200">{{ format(status.remaining_per_day, currency) }}</strong> / jour ({{ status.days_left }} j)</span>
      <span v-if="status.carried_over > 0">dont {{ format(status.carried_over, currency) }} reportés</span>
    </div>
  </div>
</template>
