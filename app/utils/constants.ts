export const CURRENCIES = [
  { code: 'EUR', label: 'Euro (€)' },
  { code: 'USD', label: 'Dollar US ($)' },
  { code: 'XOF', label: 'Franc CFA BCEAO (FCFA)' },
  { code: 'XAF', label: 'Franc CFA BEAC (FCFA)' },
  { code: 'MAD', label: 'Dirham marocain (MAD)' },
  { code: 'GBP', label: 'Livre sterling (£)' },
  { code: 'CHF', label: 'Franc suisse (CHF)' },
  { code: 'CAD', label: 'Dollar canadien ($ CA)' },
  { code: 'JPY', label: 'Yen (¥)' },
  { code: 'TND', label: 'Dinar tunisien (TND)' },
  { code: 'DZD', label: 'Dinar algérien (DZD)' },
  { code: 'NGN', label: 'Naira (₦)' },
  { code: 'GHS', label: 'Cedi (GH₵)' },
]

export const ACCOUNT_TYPES: Record<string, { label: string, icon: string }> = {
  checking: { label: 'Compte courant', icon: 'lucide:landmark' },
  savings: { label: 'Épargne', icon: 'lucide:piggy-bank' },
  cash: { label: 'Espèces', icon: 'lucide:banknote' },
  card: { label: 'Carte', icon: 'lucide:credit-card' },
  other: { label: 'Autre', icon: 'lucide:wallet' },
}

export const FREQUENCIES: Record<string, string> = {
  daily: 'Quotidienne',
  weekly: 'Hebdomadaire',
  monthly: 'Mensuelle',
  yearly: 'Annuelle',
}

export const BUDGET_PERIODS: Record<string, string> = {
  monthly: 'Mensuel',
  weekly: 'Hebdomadaire',
  yearly: 'Annuel',
}

export const PALETTE = [
  '#086313', '#A2DB91', '#3B7A77', '#3B8080', '#B095CF', '#250A45',
  '#0EA5E9', '#6366F1', '#EC4899', '#E11D48', '#F59E0B', '#64748B',
]

export const CATEGORY_ICONS = [
  'shopping-cart', 'utensils', 'coffee', 'pizza', 'beer', 'house', 'sofa', 'zap', 'droplet', 'flame', 'wifi',
  'car', 'fuel', 'bus', 'train-front', 'plane', 'bike', 'heart-pulse', 'stethoscope', 'pill', 'gamepad-2',
  'film', 'music', 'ticket', 'dumbbell', 'tree-palm', 'mountain', 'shopping-bag', 'shirt', 'gem', 'scissors',
  'repeat', 'smartphone', 'laptop', 'graduation-cap', 'book', 'gift', 'baby', 'dog', 'paw-print', 'wrench',
  'hammer', 'umbrella', 'shield', 'receipt', 'percent', 'store', 'globe', 'camera', 'palette', 'briefcase',
  'award', 'undo-2', 'coins', 'banknote', 'hand-coins', 'trending-up', 'building-2', 'wallet', 'credit-card',
  'piggy-bank', 'trophy', 'sparkles', 'tag', 'ellipsis',
].map(i => `lucide:${i}`)

export const NOTIFICATION_LABELS: Record<string, string> = {
  budget_alert_app: 'Alertes de budget dans l\'application',
  budget_alert_email: 'Alertes de budget par email',
  recurring_reminder_app: 'Rappel la veille d\'une échéance (application)',
  recurring_reminder_email: 'Rappel la veille d\'une échéance (email)',
  monthly_summary_email: 'Récapitulatif mensuel par email (le 1er du mois)',
  entry_reminder_email: 'Rappel si aucune saisie depuis 3 jours',
  goal_completed_app: 'Félicitations quand un objectif est atteint',
}

export const WIDGET_LABELS: Record<string, string> = {
  kpis: 'Chiffres clés',
  categories: 'Répartition par catégorie',
  evolution: 'Évolution sur 12 mois',
  recent: 'Dernières transactions',
  budgets: 'État des budgets',
  upcoming: 'Prochaines échéances',
  insights: 'Analyses automatiques',
}
