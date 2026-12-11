import { ArcElement, BarElement, CategoryScale, Chart, Filler, Legend, LinearScale, LineElement, PointElement, Tooltip } from 'chart.js'

let registered = false
export function registerCharts() {
  if (registered) return
  Chart.register(ArcElement, BarElement, CategoryScale, LinearScale, LineElement, PointElement, Tooltip, Legend, Filler)
  Chart.defaults.font.family = 'Inter, ui-sans-serif, system-ui, sans-serif'
  registered = true
}

export function chartTheme(dark: boolean) {
  return {
    text: dark ? '#CBD5E1' : '#64748B',
    grid: dark ? 'rgba(148,163,184,0.12)' : 'rgba(15,23,42,0.06)',
    border: dark ? '#17111F' : '#FFFFFF',
  }
}
