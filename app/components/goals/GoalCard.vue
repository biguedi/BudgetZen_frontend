<script setup lang="ts">
import type { SavingsGoal } from '~/types'

/** Carte d'objectif d'épargne (OBJ-03). */
defineProps<{ goal: SavingsGoal }>()
defineEmits<{ contribute: [], edit: [], remove: [], history: [] }>()
const { format, percent } = useMoney()
const { formatDate } = useDateFormat()
</script>

<template>
  <article class="card flex flex-col p-5">
    <div class="flex items-start gap-3">
      <CategoryIcon :icon="goal.icon" :color="goal.color" size="lg" />
      <div class="min-w-0 flex-1">
        <h3 class="truncate font-semibold">{{ goal.name }}</h3>
        <p class="text-xs muted">
          <template v-if="goal.target_date">Pour le {{ formatDate(goal.target_date) }}</template>
          <template v-else>Sans date cible</template>
        </p>
      </div>
      <BaseBadge v-if="goal.completed_at" color="green" icon="lucide:trophy">Atteint</BaseBadge>
    </div>

    <div class="mt-5 flex items-end justify-between">
      <div>
        <p class="tabular font-display text-2xl font-extrabold">{{ format(goal.current_amount) }}</p>
        <p class="text-xs muted">sur {{ format(goal.target_amount) }}</p>
      </div>
      <p class="tabular text-lg font-bold" :style="{ color: goal.color }">{{ percent(goal.percent) }}</p>
    </div>
    <div class="mt-2 h-3 overflow-hidden rounded-full bg-slate-100 dark:bg-night-line" role="progressbar" :aria-valuenow="goal.percent" aria-valuemin="0" aria-valuemax="100" :aria-label="`Objectif atteint à ${goal.percent} %`">
      <div class="h-full rounded-full transition-all duration-700" :style="{ width: `${goal.percent}%`, backgroundColor: goal.color }" />
    </div>
    <div v-if="!goal.completed_at" class="mt-3 space-y-0.5 text-xs muted">
      <p>Reste à épargner : <strong class="tabular text-slate-700 dark:text-slate-200">{{ format(goal.remaining) }}</strong></p>
      <p v-if="goal.monthly_needed">Conseillé : <strong class="tabular text-slate-700 dark:text-slate-200">{{ format(goal.monthly_needed) }} / mois</strong> pour tenir la date</p>
    </div>
    <p v-else class="mt-3 text-xs text-forest-700 dark:text-leaf">🎉 Bravo, objectif atteint !</p>

    <div class="mt-auto flex flex-wrap gap-1 border-t border-slate-100 pt-3 dark:border-night-line" style="margin-top: 1rem">
      <BaseButton size="sm" variant="soft" icon="lucide:plus" @click="$emit('contribute')">Verser / retirer</BaseButton>
      <BaseButton size="sm" variant="ghost" icon="lucide:history" @click="$emit('history')">Historique</BaseButton>
      <BaseButton size="sm" variant="ghost" icon="lucide:pencil" aria-label="Modifier" @click="$emit('edit')" />
      <BaseButton size="sm" variant="ghost" icon="lucide:trash-2" class="!text-red-600" aria-label="Supprimer" @click="$emit('remove')" />
    </div>
  </article>
</template>
