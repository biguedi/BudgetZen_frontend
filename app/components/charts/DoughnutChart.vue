<script setup lang="ts">
import { Doughnut } from 'vue-chartjs'
import { chartTheme, registerCharts } from '~/utils/chart'

registerCharts()
const props = defineProps<{
  items: { label: string, value: number, color: string, id?: number | null }[]
  centerLabel?: string
  centerValue?: string
  ariaLabel?: string
}>()
const emit = defineEmits<{ select: [id: number | null | undefined] }>()
const { isDark } = useTheme()
const { format } = useMoney()

const chartData = computed(() => ({
  labels: props.items.map(i => i.label),
  datasets: [{
    data: props.items.map(i => i.value),
    backgroundColor: props.items.map(i => i.color),
    borderColor: chartTheme(isDark.value).border,
    borderWidth: 3,
    hoverOffset: 6,
  }],
}))

const options = computed(() => ({
  responsive: true,
  maintainAspectRatio: false,
  cutout: '72%',
  plugins: {
    legend: { display: false },
    tooltip: { callbacks: { label: (ctx: any) => ` ${ctx.label} : ${format(ctx.raw)}` } },
  },
  onClick: (_: any, els: any[]) => { if (els.length) emit('select', props.items[els[0].index]?.id) },
  onHover: (e: any, els: any[]) => { if (e.native?.target) e.native.target.style.cursor = els.length ? 'pointer' : 'default' },
}))
</script>

<template>
  <figure class="relative">
    <div class="relative h-52" role="img" :aria-label="ariaLabel || 'Graphique en anneau'">
      <Doughnut :data="chartData" :options="options" />
      <div v-if="centerLabel" class="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
        <span class="text-xs muted">{{ centerLabel }}</span>
        <span class="tabular font-display text-lg font-extrabold">{{ centerValue }}</span>
      </div>
    </div>
    <!-- Résumé textuel pour les lecteurs d'écran (9.3) -->
    <figcaption class="sr-only">
      <table>
        <caption>{{ ariaLabel }}</caption>
        <tbody><tr v-for="i in items" :key="i.label"><th>{{ i.label }}</th><td>{{ format(i.value) }}</td></tr></tbody>
      </table>
    </figcaption>
  </figure>
</template>
