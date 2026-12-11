<script setup lang="ts">
import type { Transaction } from '~/types'

/** Liste regroupée par jour (TRX-02). */
const props = defineProps<{ transactions: Transaction[], selectable?: boolean, selected?: Set<number>, groupByDay?: boolean }>()
const emit = defineEmits<{ toggle: [id: number], edit: [t: Transaction], duplicate: [t: Transaction], remove: [t: Transaction] }>()
const { dayLabel } = useDateFormat()
const { signed, format } = useMoney()

const groups = computed(() => {
  if (props.groupByDay === false) return [{ day: '', items: props.transactions, total: 0 }]
  const map = new Map<string, Transaction[]>()
  for (const t of props.transactions) {
    if (!map.has(t.date)) map.set(t.date, [])
    map.get(t.date)!.push(t)
  }
  return [...map.entries()].map(([day, items]) => ({
    day,
    items,
    total: items.filter(i => i.type !== 'transfer').reduce((s, i) => s + signed(i), 0),
  }))
})
</script>

<template>
  <div>
    <section v-for="g in groups" :key="g.day" :aria-label="g.day ? dayLabel(g.day) : undefined">
      <div v-if="g.day" class="sticky top-16 z-[5] flex items-center justify-between bg-slate-50/95 px-4 py-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500 backdrop-blur dark:bg-night/95 dark:text-slate-400">
        <h3>{{ dayLabel(g.day) }}</h3>
        <span class="tabular normal-case" :class="g.total < 0 ? 'text-red-600 dark:text-red-400' : 'text-emerald-600 dark:text-emerald-400'">{{ format(g.total, undefined, { sign: true }) }}</span>
      </div>
      <div class="divide-y divide-slate-100 dark:divide-night-line/60">
        <TransactionItem
          v-for="t in g.items"
          :key="t.id"
          :transaction="t"
          :selectable="selectable"
          :selected="selected?.has(t.id)"
          @toggle="emit('toggle', t.id)"
          @edit="emit('edit', t)"
          @duplicate="emit('duplicate', t)"
          @remove="emit('remove', t)"
        />
      </div>
    </section>
  </div>
</template>
