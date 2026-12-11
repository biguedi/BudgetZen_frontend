<script setup lang="ts">
/** Mise en page de l'application connectée : barre latérale (ordinateur), barre du bas + bouton « + » (mobile). */
const ui = useUiStore()
useShortcuts()

</script>

<template>
  <div class="min-h-dvh">
    <a href="#main" class="sr-only z-50 rounded-lg bg-white px-4 py-2 focus:not-sr-only focus:fixed focus:left-4 focus:top-4">Aller au contenu</a>
    <AppSidebar />
    <div class="transition-[padding] duration-200" :class="ui.sidebarCollapsed ? 'lg:pl-20' : 'lg:pl-64'">
      <AppHeader />
      <main id="main" class="mx-auto max-w-7xl px-4 pb-28 pt-6 sm:px-6 lg:pb-12">
        <slot />
      </main>
    </div>
    <AppBottomNav />

    <!-- Bouton flottant « + » (ordinateur) : accessible depuis toutes les pages (TRX-06) -->
    <button
      type="button"
      class="fixed bottom-8 right-8 z-30 hidden size-14 place-items-center rounded-full bg-forest-600 text-white shadow-xl shadow-forest-600/30 transition hover:scale-105 hover:bg-forest-700 lg:grid dark:bg-leaf dark:text-plum"
      :aria-label="$t('common.new_transaction') + ' (touche N)'"
      title="Nouvelle transaction (N)"
      @click="ui.openNewTransaction()"
    >
      <Icon name="lucide:plus" class="size-7" />
    </button>

    <TransactionForm />
    <TransferForm v-model:open="ui.transferOpen" />
  </div>
</template>
