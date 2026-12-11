<script setup lang="ts">
import { NAV_ITEMS } from '~/utils/nav'
/** Barre de navigation en bas d'écran (mobile) + menu « Plus ». */
const ui = useUiStore()
const user = useCurrentUser()
const main = NAV_ITEMS.filter(i => ['dashboard', 'transactions', 'budgets'].includes(i.key))
const more = NAV_ITEMS.filter(i => !['dashboard', 'transactions', 'budgets'].includes(i.key))
const route = useRoute()
watch(() => route.path, () => { ui.mobileMenuOpen = false })
</script>

<template>
  <nav class="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden dark:border-night-line dark:bg-night-card/95" aria-label="Navigation mobile">
    <div class="grid h-16 grid-cols-5 items-center">
      <NuxtLink v-for="item in main.slice(0, 2)" :key="item.to" :to="item.to" class="flex h-full flex-col items-center justify-center gap-0.5 text-[11px] font-medium text-slate-500 dark:text-slate-400" active-class="!text-forest-600 dark:!text-leaf">
        <Icon :name="item.icon" class="size-5" aria-hidden="true" />
        {{ $t(`nav.${item.key}`) }}
      </NuxtLink>
      <div class="flex justify-center">
        <button type="button" class="-mt-7 grid size-14 place-items-center rounded-full bg-forest-600 text-white shadow-lg shadow-forest-600/30 ring-4 ring-slate-50 transition active:scale-95 dark:bg-leaf dark:text-plum dark:ring-night" :aria-label="$t('common.new_transaction')" @click="ui.openNewTransaction()">
          <Icon name="lucide:plus" class="size-7" />
        </button>
      </div>
      <NuxtLink :to="main[2]!.to" class="flex h-full flex-col items-center justify-center gap-0.5 text-[11px] font-medium text-slate-500 dark:text-slate-400" active-class="!text-forest-600 dark:!text-leaf">
        <Icon :name="main[2]!.icon" class="size-5" aria-hidden="true" />
        {{ $t(`nav.${main[2]!.key}`) }}
      </NuxtLink>
      <button type="button" class="flex h-full flex-col items-center justify-center gap-0.5 text-[11px] font-medium text-slate-500 dark:text-slate-400" :aria-expanded="ui.mobileMenuOpen" @click="ui.mobileMenuOpen = !ui.mobileMenuOpen">
        <Icon name="lucide:layout-grid" class="size-5" aria-hidden="true" />
        {{ $t('nav.more') }}
      </button>
    </div>
  </nav>

  <BaseModal v-model:open="ui.mobileMenuOpen" :title="$t('nav.more')" size="sm">
    <div class="grid grid-cols-3 gap-2">
      <NuxtLink v-for="item in more" :key="item.to" :to="item.to" class="flex flex-col items-center gap-1.5 rounded-xl p-3 text-center text-xs font-medium hover:bg-slate-100 dark:hover:bg-night-line" active-class="bg-forest-50 text-forest-700 dark:bg-leaf/10 dark:text-leaf">
        <Icon :name="item.icon" class="size-6" aria-hidden="true" />
        {{ $t(`nav.${item.key}`) }}
      </NuxtLink>
      <NuxtLink v-if="user?.role === 'admin'" to="/admin" class="flex flex-col items-center gap-1.5 rounded-xl p-3 text-center text-xs font-medium hover:bg-slate-100 dark:hover:bg-night-line">
        <Icon name="lucide:shield-check" class="size-6" aria-hidden="true" /> {{ $t('nav.admin') }}
      </NuxtLink>
    </div>
  </BaseModal>
</template>
