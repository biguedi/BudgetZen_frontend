<script setup lang="ts">
import { NAV_ITEMS } from '~/utils/nav'
/** Barre latérale (ordinateur), repliable avec la flèche en bordure. */
const user = useCurrentUser()
const ui = useUiStore()
const data = useDataStore()
const { format } = useMoney()
const { t } = useI18n()
const collapsed = computed(() => ui.sidebarCollapsed)
</script>

<template>
  <aside
    class="fixed inset-y-0 left-0 z-30 hidden flex-col border-r border-slate-200 bg-white transition-[width] duration-200 lg:flex dark:border-night-line dark:bg-night-card"
    :class="collapsed ? 'w-20' : 'w-64'"
    aria-label="Navigation principale"
  >
    <!-- Flèche replier / déplier -->
    <button
      type="button"
      class="absolute -right-3.5 top-5 z-10 grid size-7 place-items-center rounded-full border border-slate-200 bg-white text-slate-500 shadow-sm transition hover:border-forest-600 hover:text-forest-700 dark:border-night-line dark:bg-night-card dark:text-slate-300 dark:hover:border-leaf dark:hover:text-leaf"
      :aria-label="collapsed ? 'Déplier le menu' : 'Replier le menu'"
      :title="collapsed ? 'Déplier le menu' : 'Replier le menu'"
      :aria-expanded="!collapsed"
      @click="ui.toggleSidebar()"
    >
      <Icon :name="collapsed ? 'lucide:chevron-right' : 'lucide:chevron-left'" class="size-4" aria-hidden="true" />
    </button>

    <div class="flex h-16 items-center" :class="collapsed ? 'justify-center' : 'px-5'">
      <NuxtLink to="/dashboard" aria-label="BudgetZen, tableau de bord"><AppLogo :compact="collapsed" /></NuxtLink>
    </div>

    <!-- Solde + ajout rapide -->
    <div v-if="!collapsed" class="mx-4 mb-4 rounded-xl bg-gradient-to-br from-plum to-plum-700 p-4 text-white">
      <p class="text-xs text-plum-200">Solde total</p>
      <p class="tabular mt-0.5 font-display text-xl font-extrabold">{{ format(data.totalBalance) }}</p>
      <button type="button" class="mt-3 flex w-full items-center justify-center gap-2 rounded-lg bg-leaf py-2 text-sm font-semibold text-plum transition hover:bg-forest-200" @click="ui.openNewTransaction()">
        <Icon name="lucide:plus" class="size-4" aria-hidden="true" /> {{ $t('common.new_transaction') }}
        <kbd class="ml-1 rounded bg-plum/10 px-1.5 text-[10px] font-bold">N</kbd>
      </button>
    </div>
    <div v-else class="mb-4 flex justify-center">
      <button
        type="button"
        class="grid size-11 place-items-center rounded-xl bg-plum text-leaf transition hover:bg-plum-700"
        :aria-label="`${$t('common.new_transaction')} — solde ${format(data.totalBalance)}`"
        :title="`${$t('common.new_transaction')} (N) · Solde : ${format(data.totalBalance)}`"
        @click="ui.openNewTransaction()"
      >
        <Icon name="lucide:plus" class="size-5" aria-hidden="true" />
      </button>
    </div>

    <nav class="scrollbar-thin flex-1 space-y-0.5 overflow-y-auto px-3">
      <NuxtLink
        v-for="item in NAV_ITEMS"
        :key="item.to"
        :to="item.to"
        class="group flex min-h-11 items-center gap-3 rounded-lg text-sm font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-night-line/60 dark:hover:text-white"
        :class="collapsed ? 'justify-center' : 'px-3'"
        active-class="!bg-forest-50 !text-forest-700 dark:!bg-leaf/10 dark:!text-leaf"
        :title="collapsed ? t(`nav.${item.key}`) : undefined"
        :aria-label="collapsed ? t(`nav.${item.key}`) : undefined"
      >
        <Icon :name="item.icon" class="size-5 shrink-0" aria-hidden="true" />
        <span v-if="!collapsed">{{ $t(`nav.${item.key}`) }}</span>
      </NuxtLink>
      <NuxtLink
        v-if="user?.role === 'admin'"
        to="/admin"
        class="flex min-h-11 items-center gap-3 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-night-line/60"
        :class="collapsed ? 'justify-center' : 'px-3'"
        active-class="!bg-plum-100 !text-plum-700 dark:!bg-lavender/15 dark:!text-lavender"
        :title="collapsed ? t('nav.admin') : undefined"
        :aria-label="collapsed ? t('nav.admin') : undefined"
      >
        <Icon name="lucide:shield-check" class="size-5 shrink-0" aria-hidden="true" />
        <span v-if="!collapsed">{{ $t('nav.admin') }}</span>
      </NuxtLink>
    </nav>

    <div v-if="!collapsed" class="border-t border-slate-100 p-3 text-xs muted dark:border-night-line">
      <NuxtLink to="/privacy" class="hover:underline">Confidentialité</NuxtLink> ·
      <NuxtLink to="/terms" class="hover:underline">CGU</NuxtLink>
    </div>
  </aside>
</template>
