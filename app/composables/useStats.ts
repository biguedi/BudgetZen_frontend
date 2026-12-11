import type { CategoryBreakdown, Dashboard } from '~/types'

/** Appels aux statistiques (5.10, 5.11). */
export function useStats() {
  const api = useApi()
  return {
    dashboard: (month?: string) => api.get<{ data: Dashboard }>('/dashboard', month ? { month } : {}).then(r => r.data),
    byCategory: (from: string, to: string, type: 'expense' | 'income' = 'expense') => api.get<{ data: CategoryBreakdown[] }>('/stats/by-category', { from, to, type }).then(r => r.data),
    annual: (year: number) => api.get<{ data: any }>('/stats/monthly', { year }).then(r => r.data),
    monthlyReport: (month: string) => api.get<{ data: any }>('/stats/monthly-report', { month }).then(r => r.data),
    categoryEvolution: (id: number, month?: string) => api.get<{ data: { month: string, total: number }[] }>(`/stats/categories/${id}`, month ? { month } : {}).then(r => r.data),
    compare: (q: { a_from: string, a_to: string, b_from: string, b_to: string }) => api.get<{ data: any }>('/stats/compare', q).then(r => r.data),
    cashflow: (from: string, to: string) => api.get<{ data: { date: string, balance: number }[] }>('/stats/cashflow', { from, to }).then(r => r.data),
    calendar: (from: string, to: string) => api.get<{ data: { date: string, expense: number, income: number }[] }>('/stats/calendar', { from, to }).then(r => r.data),
    insights: (month?: string) => api.get<{ data: any[] }>('/stats/insights', month ? { month } : {}).then(r => r.data),
  }
}
