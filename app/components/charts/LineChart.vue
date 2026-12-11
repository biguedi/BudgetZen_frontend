<script setup lang="ts">
import { Line } from 'vue-chartjs'
import { chartTheme, registerCharts } from '~/utils/chart'

registerCharts()
const props = withDefaults(defineProps<{
  labels: string[]
  datasets: { label: string, data: number[], color: string, fill?: boolean }[]
  height?: number
  ariaLabel?: string
}>(), { height: 260 })
const { isDark } = useTheme()
const { format } = useMoney()

const chartData = computed(() => ({
  labels: props.labels,
  datasets: props.datasets.map(d => ({
    label: d.label,
    data: d.data,
    borderColor: d.color,
    backgroundColor: `${d.color}26`,
    fill: d.fill ?? true,
    tension: 0.35,
    pointRadius: props.labels.length > 40 ? 0 : 3,
    pointHoverRadius: 5,
    borderWidth: 2.5,
  })),
}))

const options = computed(() => {
  const t = chartTheme(isDark.value)
  return {
    responsive: true,
    maintainAspectRatio: false,
    interaction: { mode: 'index' as const, intersect: false },
    plugins: {
      legend: { display: props.datasets.length > 1, position: 'bottom' as const, labels: { color: t.text, usePointStyle: true, boxWidth: 8 } },
      tooltip: { callbacks: { label: (ctx: any) => ` ${ctx.dataset.label} : ${format(ctx.raw)}` } },
    },
    scales: {
      x: { grid: { display: false }, ticks: { color: t.text, maxTicksLimit: 8 } },
      y: { grid: { color: t.grid }, border: { display: false }, ticks: { color: t.text, callback: (v: any) => format(v, undefined, { compact: true }) } },
    },
  }
})
</script>

<template>
  <figure>
    <div :style="{ height: `${height}px` }" role="img" :aria-label="ariaLabel || 'Courbe'">
      <Line :data="chartData" :options="options" />
    </div>
    <figcaption class="sr-only">
      {{ ariaLabel }} :
      <span v-for="d in datasets" :key="d.label">{{ d.label }} de {{ format(d.data[0] ?? 0) }} à {{ format(d.data[d.data.length - 1] ?? 0) }}. </span>
    </figcaption>
  </figure>
</template>
