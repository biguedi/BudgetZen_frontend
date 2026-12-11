// Types des ressources renvoyées par l'API BudgetZen (/api/v1)

export type TransactionType = 'expense' | 'income' | 'transfer'
export type CategoryType = 'expense' | 'income'
export type AccountType = 'checking' | 'savings' | 'cash' | 'card' | 'other'
export type Frequency = 'daily' | 'weekly' | 'monthly' | 'yearly'
export type BudgetPeriod = 'monthly' | 'weekly' | 'yearly'

export interface DashboardWidget { id: string, visible: boolean }

export interface User {
  id: number
  name: string
  email: string
  avatar_url: string | null
  currency: string
  locale: 'fr' | 'en'
  theme: 'light' | 'dark' | 'system'
  month_start_day: number
  date_format: string
  number_format: string
  week_start: number
  notification_preferences: Record<string, boolean>
  dashboard_widgets: DashboardWidget[]
  role: 'user' | 'admin'
  two_factor_enabled: boolean
  has_password: boolean
  provider: string | null
  onboarded: boolean
  created_at: string
}

export interface Account {
  id: number
  name: string
  type: AccountType
  initial_balance: string
  balance: string | null
  currency: string
  color: string
  is_archived: boolean
  transactions_count?: number
}

export interface Category {
  id: number
  name: string
  type: CategoryType
  color: string
  icon: string
  position: number
  parent_id: number | null
  transactions_count?: number
}

export interface Tag { id: number, name: string, color: string, transactions_count?: number }

export interface Split { id?: number, category_id: number | null, amount: string, category?: Category | null }

export interface Transaction {
  id: number
  type: TransactionType
  amount: string
  date: string
  description: string | null
  note: string | null
  place: string | null
  account_id: number
  category_id: number | null
  recurring_id: number | null
  transfer_id: string | null
  transfer_direction: 'in' | 'out' | null
  has_attachment: boolean
  attachment_name: string | null
  account?: Account
  category?: Category | null
  tags?: Tag[]
  splits?: Split[]
  counterpart_account?: Account | null
  created_at: string
  updated_at: string
}

export interface BudgetStatus {
  period_start: string
  period_end: string
  limit: number
  carried_over: number
  spent: number
  percent: number
  remaining: number
  days_left: number
  remaining_per_day: number
  level: 'green' | 'orange' | 'red'
}

export interface Budget {
  id: number
  category_id: number | null
  category?: Category | null
  amount: string
  period: BudgetPeriod
  alert_thresholds: number[]
  rollover: boolean
  status: BudgetStatus | null
  history: { period_start: string, period_end: string, budget: number, spent: number }[] | null
}

export interface RecurringTransaction {
  id: number
  type: CategoryType
  amount: string
  monthly_amount: string
  description: string | null
  frequency: Frequency
  start_date: string
  end_date: string | null
  next_due_date: string
  is_active: boolean
  remind: boolean
  account_id: number
  category_id: number | null
  account?: Account
  category?: Category | null
  transactions_count?: number
}

export interface SavingsGoal {
  id: number
  name: string
  target_amount: string
  current_amount: string
  target_date: string | null
  icon: string
  color: string
  completed_at: string | null
  percent: number
  remaining: string
  monthly_needed: string | null
  contributions?: { id: number, amount: string, date: string, note: string | null }[]
}

export interface CategoryBreakdown {
  category_id: number | null
  name: string
  color: string
  icon: string
  total: number
  percent: number
}

export interface MonthSeries { month: string, income: number, expense: number, savings: number }

export interface Insight { type: 'info' | 'success' | 'warning', icon: string, text: string }

export interface Kpi { value: number, change: number | null }

export interface Dashboard {
  month: string
  period: { from: string, to: string }
  currency: string
  kpis: { balance: Kpi, expense: Kpi, income: Kpi, savings: Kpi }
  by_category: CategoryBreakdown[]
  evolution: MonthSeries[]
  insights: Insight[]
  recent_transactions: Transaction[]
  budgets: { id: number, name: string, color: string, icon: string, period: BudgetPeriod, status: BudgetStatus }[]
  upcoming: { date: string, recurring: RecurringTransaction }[]
}

export interface AppNotification {
  id: string
  data: { kind: string, title: string, message: string, level: 'info' | 'success' | 'warning' | 'danger', link?: string }
  read_at: string | null
  created_at: string
}

export interface Paginated<T> {
  data: T[]
  meta: { current_page: number, last_page: number, per_page: number, total: number, from: number | null, to: number | null }
  links: Record<string, string | null>
}

export interface TransactionFilters {
  from?: string
  to?: string
  period?: string
  type?: TransactionType | ''
  category_ids?: number[]
  account_ids?: number[]
  tag_ids?: number[]
  min_amount?: string
  max_amount?: string
  search?: string
  sort?: string
  page?: number
}

export interface SavedFilter { id: number, name: string, filters: TransactionFilters }
