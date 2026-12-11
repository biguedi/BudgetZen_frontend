<script setup lang="ts">
/** Montant avec couleur, signe et devise (8.2) — l'information n'est jamais portée par la couleur seule. */
const props = withDefaults(defineProps<{
  amount: number | string
  currency?: string
  type?: 'expense' | 'income' | 'transfer' | 'auto' | 'neutral'
  direction?: 'in' | 'out' | null
  size?: 'sm' | 'md' | 'lg' | 'xl'
}>(), { type: 'auto', size: 'md' })

const { format } = useMoney()
const value = computed(() => {
  const n = typeof props.amount === 'string' ? Number.parseFloat(props.amount) : props.amount
  if (props.type === 'expense') return -Math.abs(n)
  if (props.type === 'income') return Math.abs(n)
  if (props.type === 'transfer') return props.direction === 'out' ? -Math.abs(n) : Math.abs(n)
  return n
})
const tone = computed(() => {
  if (props.type === 'neutral') return 'text-slate-900 dark:text-slate-100'
  if (props.type === 'transfer') return 'text-lagoon dark:text-teal-300'
  return value.value < 0 ? 'text-red-600 dark:text-red-400' : value.value > 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-500'
})
</script>

<template>
  <span class="tabular whitespace-nowrap font-semibold" :class="[tone, { sm: 'text-sm', md: 'text-base', lg: 'text-lg', xl: 'text-2xl sm:text-3xl font-display font-extrabold' }[size]]">
    {{ format(value, currency, { sign: type !== 'neutral' }) }}
  </span>
</template>
