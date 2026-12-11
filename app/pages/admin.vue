<script setup lang="ts">
import { monthLabel } from '~/utils/dates'

definePageMeta({ middleware: ['auth', 'admin'] })

/** Administration (module 5.15) : statistiques, utilisateurs, catégories par défaut, journaux. */
const api = useApi()
const toast = useToast()
const { confirm } = useConfirm()
const { formatDate, relative } = useDateFormat()
const me = useCurrentUser()

const tab = ref<'stats' | 'users' | 'categories' | 'logs'>('stats')
const tabs = [
  { value: 'stats', label: 'Vue d\'ensemble', icon: 'lucide:chart-column' },
  { value: 'users', label: 'Utilisateurs', icon: 'lucide:users' },
  { value: 'categories', label: 'Catégories par défaut', icon: 'lucide:shapes' },
  { value: 'logs', label: 'Journaux', icon: 'lucide:scroll-text' },
]

// Statistiques (ADM-01)
const stats = ref<any>(null)
async function loadStats() {
  try { stats.value = (await api.get<{ data: any }>('/admin/stats')).data }
  catch (e: any) { toast.error(e.message) }
}

// Utilisateurs (ADM-02)
interface AdminUser { id: number, name: string, email: string, role: string, suspended: boolean, transactions_count: number, last_login_at: string | null, created_at: string }
const users = ref<AdminUser[]>([])
const usersMeta = ref<{ current_page: number, last_page: number, total: number } | null>(null)
const userQuery = reactive({ search: '', status: '', page: 1 })
const debouncedSearch = useDebouncedRef(toRef(userQuery, 'search'), 300)
async function loadUsers() {
  try {
    const res = await api.get<{ data: AdminUser[], meta: any }>('/admin/users', { search: debouncedSearch.value || undefined, status: userQuery.status || undefined, page: userQuery.page })
    users.value = res.data
    usersMeta.value = res.meta
  }
  catch (e: any) { toast.error(e.message) }
}
watch([debouncedSearch, () => userQuery.status], () => { userQuery.page = 1; loadUsers() })
watch(() => userQuery.page, loadUsers)
async function patchUser(u: AdminUser, payload: Record<string, any>, message: string) {
  try { await api.patch(`/admin/users/${u.id}`, payload); toast.success(message); loadUsers() }
  catch (e: any) { toast.error(e.message) }
}
async function toggleSuspend(u: AdminUser) {
  if (!u.suspended && !(await confirm({ title: `Suspendre ${u.name} ?`, message: 'Il ne pourra plus se connecter.', confirmLabel: 'Suspendre', danger: true }))) return
  patchUser(u, { suspended: !u.suspended }, u.suspended ? 'Compte réactivé.' : 'Compte suspendu.')
}
async function deleteUser(u: AdminUser) {
  if (!(await confirm({ title: `Supprimer ${u.email} ?`, message: 'Toutes ses données seront effacées définitivement.', confirmLabel: 'Supprimer', danger: true }))) return
  try { await api.del(`/admin/users/${u.id}`); toast.success('Utilisateur supprimé.'); loadUsers() }
  catch (e: any) { toast.error(e.message) }
}

// Catégories par défaut (ADM-03)
interface DefaultCat { id: number, name: string, type: 'expense' | 'income', color: string, icon: string, position: number }
const defaults = ref<DefaultCat[]>([])
const catForm = reactive({ open: false, id: 0, name: '', type: 'expense' as 'expense' | 'income', color: '#3B7A77', icon: 'lucide:tag', error: '' })
async function loadDefaults() {
  try { defaults.value = (await api.get<{ data: DefaultCat[] }>('/admin/default-categories')).data }
  catch (e: any) { toast.error(e.message) }
}
function openCat(c: DefaultCat | null = null) { Object.assign(catForm, { open: true, id: c?.id ?? 0, name: c?.name ?? '', type: c?.type ?? 'expense', color: c?.color ?? '#3B7A77', icon: c?.icon ?? 'lucide:tag', error: '' }) }
async function saveCat() {
  try {
    const p = { name: catForm.name, type: catForm.type, color: catForm.color, icon: catForm.icon }
    catForm.id ? await api.put(`/admin/default-categories/${catForm.id}`, p) : await api.post('/admin/default-categories', p)
    catForm.open = false
    loadDefaults()
    toast.success('Catégorie par défaut enregistrée (s\'applique aux nouveaux inscrits).')
  }
  catch (e: any) { catForm.error = e.message }
}
async function deleteCat(c: DefaultCat) {
  if (!(await confirm({ title: `Supprimer « ${c.name} » ?`, message: 'Les comptes existants ne sont pas modifiés.', confirmLabel: 'Supprimer', danger: true }))) return
  try { await api.del(`/admin/default-categories/${c.id}`); loadDefaults() }
  catch (e: any) { toast.error(e.message) }
}

// Journaux (ADM-04)
interface Log { id: number, action: string, level: string, description: string | null, ip_address: string | null, created_at: string, user: { id: number, name: string, email: string } | null }
const logs = ref<Log[]>([])
const logsMeta = ref<{ current_page: number, last_page: number } | null>(null)
const logQuery = reactive({ level: '', page: 1 })
async function loadLogs() {
  try {
    const res = await api.get<{ data: Log[], meta: any }>('/admin/activity-logs', { level: logQuery.level || undefined, page: logQuery.page })
    logs.value = res.data
    logsMeta.value = res.meta
  }
  catch (e: any) { toast.error(e.message) }
}
watch(() => logQuery.level, () => { logQuery.page = 1; loadLogs() })
watch(() => logQuery.page, loadLogs)

const loaders = { stats: loadStats, users: loadUsers, categories: loadDefaults, logs: loadLogs }
watch(tab, t => loaders[t]())
onMounted(loadStats)
</script>

<template>
  <div>
    <PageTitle :title="$t('nav.admin')" subtitle="Supervision de la plateforme BudgetZen." />
    <BaseTabs v-model="tab" :tabs="tabs" class="mb-6" />

    <section v-if="tab === 'stats'">
      <SkeletonLoader v-if="!stats" variant="cards" />
      <div v-else class="space-y-6">
        <div class="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <div class="card p-4"><p class="text-xs muted">Utilisateurs</p><p class="font-display text-2xl font-bold">{{ stats.users_total }}</p><p class="text-xs muted">{{ stats.users_suspended }} suspendu(s)</p></div>
          <div class="card p-4"><p class="text-xs muted">Actifs (30 j)</p><p class="font-display text-2xl font-bold">{{ stats.active_users_30d }}</p><p class="text-xs muted">{{ stats.active_users_7d }} sur 7 jours</p></div>
          <div class="card p-4"><p class="text-xs muted">Transactions</p><p class="font-display text-2xl font-bold">{{ stats.transactions_total.toLocaleString('fr-FR') }}</p></div>
          <div class="card p-4"><p class="text-xs muted">Transactions (30 j)</p><p class="font-display text-2xl font-bold">{{ stats.transactions_30d.toLocaleString('fr-FR') }}</p></div>
        </div>
        <BaseCard title="Inscriptions par mois">
          <LazyBarChart :labels="stats.signups_by_month.map((m: any) => monthLabel(m.month, 'fr', true))" :datasets="[{ label: 'Inscriptions', data: stats.signups_by_month.map((m: any) => m.count), color: '#3B8080' }]" :height="240" aria-label="Nombre d'inscriptions par mois" />
        </BaseCard>
      </div>
    </section>

    <section v-else-if="tab === 'users'" class="space-y-4">
      <div class="flex flex-wrap gap-3">
        <BaseInput v-model="userQuery.search" label="Rechercher" sr-only-label placeholder="Nom ou email…" icon="lucide:search" class="w-full sm:w-72" />
        <BaseSelect v-model="userQuery.status" label="Statut" sr-only-label :options="[{ value: '', label: 'Tous' }, { value: 'suspended', label: 'Suspendus' }]" class="w-40" />
      </div>
      <div class="card scrollbar-thin overflow-x-auto">
        <table class="w-full min-w-[720px] text-sm">
          <caption class="sr-only">Liste des utilisateurs</caption>
          <thead><tr class="border-b border-slate-100 text-left text-xs muted dark:border-night-line"><th class="px-4 py-3 font-medium">Utilisateur</th><th class="px-3 font-medium">Inscrit</th><th class="px-3 font-medium">Dernière connexion</th><th class="px-3 text-right font-medium">Transactions</th><th class="px-3 font-medium">Statut</th><th class="px-4"><span class="sr-only">Actions</span></th></tr></thead>
          <tbody class="divide-y divide-slate-100 dark:divide-night-line">
            <tr v-for="u in users" :key="u.id">
              <td class="px-4 py-2.5"><p class="font-medium">{{ u.name }} <BaseBadge v-if="u.role === 'admin'" color="plum">admin</BaseBadge></p><p class="text-xs muted">{{ u.email }}</p></td>
              <td class="px-3">{{ formatDate(u.created_at) }}</td>
              <td class="px-3">{{ u.last_login_at ? relative(u.last_login_at) : '—' }}</td>
              <td class="tabular px-3 text-right">{{ u.transactions_count }}</td>
              <td class="px-3"><BaseBadge v-if="u.suspended" color="red">Suspendu</BaseBadge><BaseBadge v-else color="green">Actif</BaseBadge></td>
              <td class="px-4 text-right">
                <template v-if="u.id !== me?.id">
                  <BaseButton size="sm" variant="ghost" :icon="u.role === 'admin' ? 'lucide:shield-minus' : 'lucide:shield-plus'" :aria-label="u.role === 'admin' ? 'Retirer le rôle admin' : 'Promouvoir admin'" @click="patchUser(u, { role: u.role === 'admin' ? 'user' : 'admin' }, 'Rôle modifié.')" />
                  <BaseButton size="sm" variant="ghost" :icon="u.suspended ? 'lucide:user-check' : 'lucide:user-x'" :aria-label="u.suspended ? 'Réactiver' : 'Suspendre'" @click="toggleSuspend(u)" />
                  <BaseButton size="sm" variant="ghost" icon="lucide:trash-2" class="!text-red-600" aria-label="Supprimer" @click="deleteUser(u)" />
                </template>
              </td>
            </tr>
            <tr v-if="!users.length"><td colspan="6" class="px-4 py-6 text-center muted">Aucun utilisateur.</td></tr>
          </tbody>
        </table>
      </div>
      <nav v-if="usersMeta && usersMeta.last_page > 1" class="flex items-center justify-center gap-2" aria-label="Pagination">
        <BaseButton size="sm" variant="secondary" icon="lucide:chevron-left" :disabled="userQuery.page <= 1" aria-label="Page précédente" @click="userQuery.page--" />
        <span class="text-sm muted">{{ userQuery.page }} / {{ usersMeta.last_page }} · {{ usersMeta.total }} utilisateurs</span>
        <BaseButton size="sm" variant="secondary" icon="lucide:chevron-right" :disabled="userQuery.page >= usersMeta.last_page" aria-label="Page suivante" @click="userQuery.page++" />
      </nav>
    </section>

    <section v-else-if="tab === 'categories'" class="space-y-4">
      <div class="flex justify-end"><BaseButton icon="lucide:plus" @click="openCat()">Ajouter</BaseButton></div>
      <div class="grid gap-6 md:grid-cols-2">
        <BaseCard v-for="type in ['expense', 'income'] as const" :key="type" :title="type === 'expense' ? 'Dépenses' : 'Revenus'" :padded="false">
          <ul class="divide-y divide-slate-100 pb-2 dark:divide-night-line">
            <li v-for="c in defaults.filter(d => d.type === type)" :key="c.id" class="flex items-center gap-3 px-5 py-2">
              <CategoryIcon :icon="c.icon" :color="c.color" size="sm" /><span class="flex-1 text-sm">{{ c.name }}</span>
              <BaseButton size="sm" variant="ghost" icon="lucide:pencil" :aria-label="`Modifier ${c.name}`" @click="openCat(c)" />
              <BaseButton size="sm" variant="ghost" icon="lucide:trash-2" class="!text-red-600" :aria-label="`Supprimer ${c.name}`" @click="deleteCat(c)" />
            </li>
          </ul>
        </BaseCard>
      </div>
      <BaseModal v-model:open="catForm.open" :title="catForm.id ? 'Modifier la catégorie' : 'Nouvelle catégorie par défaut'" size="sm">
        <form id="defcat-form" class="space-y-4" @submit.prevent="saveCat">
          <BaseInput v-model="catForm.name" label="Nom" :error="catForm.error" required maxlength="50" />
          <BaseSelect v-model="catForm.type" label="Type" :options="[{ value: 'expense', label: 'Dépense' }, { value: 'income', label: 'Revenu' }]" />
          <IconPicker v-model="catForm.icon" label="Icône" :color="catForm.color" />
          <ColorPicker v-model="catForm.color" label="Couleur" />
        </form>
        <template #footer><BaseButton variant="secondary" @click="catForm.open = false">Annuler</BaseButton><BaseButton type="submit" form="defcat-form">Enregistrer</BaseButton></template>
      </BaseModal>
    </section>

    <section v-else-if="tab === 'logs'" class="space-y-4">
      <BaseSelect v-model="logQuery.level" label="Niveau" sr-only-label class="w-44" :options="[{ value: '', label: 'Tous les niveaux' }, { value: 'info', label: 'Info' }, { value: 'warning', label: 'Avertissement' }, { value: 'error', label: 'Erreur' }]" />
      <div class="card scrollbar-thin overflow-x-auto">
        <table class="w-full min-w-[720px] text-sm">
          <caption class="sr-only">Journal d'activité</caption>
          <thead><tr class="border-b border-slate-100 text-left text-xs muted dark:border-night-line"><th class="px-4 py-3 font-medium">Date</th><th class="px-3 font-medium">Niveau</th><th class="px-3 font-medium">Action</th><th class="px-3 font-medium">Utilisateur</th><th class="px-4 font-medium">IP</th></tr></thead>
          <tbody class="divide-y divide-slate-100 dark:divide-night-line">
            <tr v-for="l in logs" :key="l.id">
              <td class="whitespace-nowrap px-4 py-2">{{ formatDate(l.created_at, 'dd/MM/yyyy HH:mm') }}</td>
              <td class="px-3"><BaseBadge :color="l.level === 'error' ? 'red' : l.level === 'warning' ? 'amber' : 'slate'">{{ l.level }}</BaseBadge></td>
              <td class="px-3"><p class="font-medium">{{ l.action }}</p><p class="text-xs muted">{{ l.description }}</p></td>
              <td class="px-3 text-xs">{{ l.user?.email ?? '—' }}</td>
              <td class="px-4 text-xs muted">{{ l.ip_address }}</td>
            </tr>
            <tr v-if="!logs.length"><td colspan="5" class="px-4 py-6 text-center muted">Aucune entrée.</td></tr>
          </tbody>
        </table>
      </div>
      <nav v-if="logsMeta && logsMeta.last_page > 1" class="flex items-center justify-center gap-2" aria-label="Pagination">
        <BaseButton size="sm" variant="secondary" icon="lucide:chevron-left" :disabled="logQuery.page <= 1" aria-label="Page précédente" @click="logQuery.page--" />
        <span class="text-sm muted">{{ logQuery.page }} / {{ logsMeta.last_page }}</span>
        <BaseButton size="sm" variant="secondary" icon="lucide:chevron-right" :disabled="logQuery.page >= logsMeta.last_page" aria-label="Page suivante" @click="logQuery.page++" />
      </nav>
    </section>
  </div>
</template>
