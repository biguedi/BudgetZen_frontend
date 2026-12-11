<script setup lang="ts">
const user = useCurrentUser()
</script>

<template>
  <div class="min-h-dvh">
    <header class="sticky top-0 z-30 border-b border-slate-200/60 bg-white/80 backdrop-blur dark:border-night-line dark:bg-night/80">
      <div class="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <NuxtLink to="/" aria-label="Accueil BudgetZen"><AppLogo /></NuxtLink>
        <nav class="flex items-center gap-2">
          <ThemeToggle />
          <template v-if="user">
            <BaseButton to="/dashboard" icon-right="lucide:arrow-right">Mon tableau de bord</BaseButton>
          </template>
          <template v-else>
            <BaseButton to="/login" variant="ghost">Se connecter</BaseButton>
            <BaseButton to="/register">Créer un compte</BaseButton>
          </template>
        </nav>
      </div>
    </header>
    <main><slot /></main>
    <footer class="border-t border-slate-200 bg-white py-10 dark:border-night-line dark:bg-night-card">
      <div class="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 text-sm muted sm:flex-row sm:px-6">
        <AppLogo />
        <nav class="flex gap-4">
          <NuxtLink to="/privacy" class="hover:underline">Politique de confidentialité</NuxtLink>
          <NuxtLink to="/terms" class="hover:underline">Conditions d'utilisation</NuxtLink>
        </nav>
        <p>© {{ new Date().getFullYear() }} BudgetZen</p>
      </div>
    </footer>
  </div>
</template>
