<script setup lang="ts">
import { Bar } from 'vue-chartjs'
import { chartTheme, registerCharts } from '~/utils/chart'

registerCharts()
const props = withDefaults(defineProps<{
  labels: string[]
  datasets: { label: string, data: number[], color: string }[]
  height?: number
  ariaLabel?: string
  stacked?: boolean
}>(), { height: 260 })
const { isDark } = useTheme()
const { format } = useMoney()

const chartData = computed(() => ({
  labels: props.labels,
  datasets: props.datasets.map(d => ({ label: d.label, data: d.data, backgroundColor: d.color, borderRadius: 6, maxBarThickness: 22 })),
}))

const options = computed(() => {
  const t = chartTheme(isDark.value)
  return {
    responsive: true,
    maintainAspectRatio: false,
    interaction: { mode: 'index' as const, intersect: false },
    plugins: {
      legend: { position: 'bottom' as const, labels: { color: t.text, usePointStyle: true, pointStyle: 'circle', boxWidth: 8 } },
      tooltip: { callbacks: { label: (ctx: any) => ` ${ctx.dataset.label} : ${format(ctx.raw)}` } },
    },
    scales: {
      x: { stacked: props.stacked, grid: { display: false }, ticks: { color: t.text } },
      y: { stacked: props.stacked, grid: { color: t.grid }, border: { display: false }, ticks: { color: t.text, callback: (v: any) => format(v, undefined, { compact: true }) } },
    },
  }
})
</script>

<template>
  <figure>
    <div :style="{ height: `${height}px` }" role="img" :aria-label="ariaLabel || 'Histogramme'">
      <Bar :data="chartData" :options="options" />
    </div>
    <figcaption class="sr-only">
      <table>
        <caption>{{ ariaLabel }}</caption>
        <thead><tr><th>Période</th><th v-for="d in datasets" :key="d.label">{{ d.label }}</th></tr></thead>
        <tbody><tr v-for="(l, i) in labels" :key="l"><th>{{ l }}</th><td v-for="d in datasets" :key="d.label">{{ format(d.data[i] ?? 0) }}</td></tr></tbody>
      </table>
    </figcaption>
  </figure>
</template>
