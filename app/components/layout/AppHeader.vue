<script setup lang="ts">
/** En-tête : logo (mobile), recherche, thème, notifications, menu utilisateur. */
const user = useCurrentUser()
const { logout } = useSanctumAuth()
const toast = useToast()
const menuOpen = ref(false)
const search = ref('')
const menu = ref<HTMLElement | null>(null)

function submitSearch() {
  navigateTo({ path: '/transactions', query: { search: search.value || undefined, period: 'all' } })
  search.value = ''
}

async function doLogout() {
  menuOpen.value = false
  try { await logout() }
  catch { await navigateTo('/login') }
  toast.info('Vous êtes déconnecté.')
}

// Si la photo ne se charge pas (fichier absent, lien storage manquant…), on affiche les initiales.
const avatarFailed = ref(false)
watch(() => user.value?.avatar_url, () => { avatarFailed.value = false })
const initials = computed(() => (user.value?.name || '?').split(' ').map(p => p[0]).join('').slice(0, 2).toUpperCase())

function onDocClick(e: MouseEvent) {
  if (menuOpen.value && menu.value && !menu.value.contains(e.target as Node)) menuOpen.value = false
}
onMounted(() => document.addEventListener('click', onDocClick))
onBeforeUnmount(() => document.removeEventListener('click', onDocClick))
</script>

<template>
  <header class="sticky top-0 z-20 border-b border-slate-200/70 bg-slate-50/85 backdrop-blur dark:border-night-line dark:bg-night/85">
    <div class="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 sm:px-6">
      <NuxtLink to="/dashboard" class="lg:hidden" aria-label="Tableau de bord"><AppLogo compact /></NuxtLink>

      <form class="relative hidden max-w-md flex-1 sm:block" role="search" @submit.prevent="submitSearch">
        <label for="global-search" class="sr-only">{{ $t('common.search') }}</label>
        <Icon name="lucide:search" class="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
        <input id="global-search" v-model="search" type="search" placeholder="Rechercher une transaction…" class="field !bg-white pl-9 dark:!bg-night-card">
      </form>

      <div class="ml-auto flex items-center gap-1">
        <ThemeToggle />
        <NotificationBell />
        <div ref="menu" class="relative">
          <button type="button" class="flex items-center gap-2 rounded-xl p-1.5 hover:bg-slate-100 dark:hover:bg-night-line" :aria-expanded="menuOpen" aria-haspopup="menu" aria-label="Menu du compte" @click="menuOpen = !menuOpen">
            <img v-if="user?.avatar_url && !avatarFailed" :src="user.avatar_url" alt="" class="size-8 rounded-full object-cover" @error="avatarFailed = true">
            <span v-else class="grid size-8 place-items-center rounded-full bg-lavender text-xs font-bold text-plum">{{ initials }}</span>
            <Icon name="lucide:chevron-down" class="hidden size-4 text-slate-400 sm:block" aria-hidden="true" />
          </button>
          <div v-if="menuOpen" role="menu" class="absolute right-0 top-12 z-50 w-60 overflow-hidden rounded-xl border border-slate-200 bg-white py-1 shadow-xl dark:border-night-line dark:bg-night-card">
            <div class="border-b border-slate-100 px-4 py-3 dark:border-night-line">
              <p class="truncate text-sm font-semibold">{{ user?.name }}</p>
              <p class="truncate text-xs muted">{{ user?.email }}</p>
            </div>
            <NuxtLink to="/settings" role="menuitem" class="flex items-center gap-2 px-4 py-2.5 text-sm hover:bg-slate-50 dark:hover:bg-night-line" @click="menuOpen = false">
              <Icon name="lucide:user-cog" class="size-4" aria-hidden="true" /> {{ $t('nav.settings') }}
            </NuxtLink>
            <NuxtLink v-if="user?.role === 'admin'" to="/admin" role="menuitem" class="flex items-center gap-2 px-4 py-2.5 text-sm hover:bg-slate-50 dark:hover:bg-night-line" @click="menuOpen = false">
              <Icon name="lucide:shield-check" class="size-4" aria-hidden="true" /> {{ $t('nav.admin') }}
            </NuxtLink>
            <button type="button" role="menuitem" class="flex w-full items-center gap-2 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-500/10" @click="doLogout">
              <Icon name="lucide:log-out" class="size-4" aria-hidden="true" /> {{ $t('nav.logout') }}
            </button>
          </div>
        </div>
      </div>
    </div>
  </header>
</template>
