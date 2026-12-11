<script setup lang="ts">
/**
 * Mise en page des écrans d'authentification : carte centrée en deux volets,
 * illustration à vagues aux couleurs BudgetZen à gauche, formulaire à droite.
 */
const route = useRoute()
const HEROES: Record<string, [string, string]> = {
  'login': ['Bon', 'retour !'],
  'register': ['Bienvenue', 'à bord !'],
  'forgot-password': ['Pas de', 'panique !'],
  'reset-password': ['Nouveau', 'départ !'],
  'onboarding': ['C\'est', 'parti !'],
}
const hero = computed(() => HEROES[String(route.name)] ?? ['Bienvenue', 'à bord !'])
</script>

<template>
  <div class="flex min-h-dvh flex-col items-center justify-center bg-slate-50 px-4 py-6 sm:px-6 sm:py-10 dark:bg-night">
    <div class="grid w-full max-w-5xl overflow-hidden rounded-2xl bg-white shadow-[0_40px_80px_-30px_rgba(37,10,69,0.35)] ring-1 ring-slate-900/5 lg:grid-cols-2 dark:bg-night-card dark:shadow-black/50 dark:ring-white/5">
      <!-- Volet illustré -->
      <aside class="relative h-44 overflow-hidden sm:h-56 lg:h-auto lg:min-h-[640px]">
        <svg class="absolute inset-0 size-full" viewBox="0 0 500 640" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <defs>
            <linearGradient id="bz-bg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stop-color="#A2DB91" />
              <stop offset="0.55" stop-color="#B095CF" />
              <stop offset="1" stop-color="#A2DB91" />
            </linearGradient>
            <linearGradient id="bz-wave-1" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stop-color="#B095CF" />
              <stop offset="0.6" stop-color="#5B2C8F" />
              <stop offset="1" stop-color="#250A45" />
            </linearGradient>
            <linearGradient id="bz-wave-2" x1="0" y1="1" x2="1" y2="0">
              <stop offset="0" stop-color="#250A45" />
              <stop offset="0.5" stop-color="#3B7A77" />
              <stop offset="1" stop-color="#086313" />
            </linearGradient>
            <linearGradient id="bz-wave-3" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stop-color="#A2DB91" stop-opacity="0.9" />
              <stop offset="1" stop-color="#3B8080" stop-opacity="0.7" />
            </linearGradient>
          </defs>
          <rect width="500" height="640" fill="url(#bz-bg)" />
          <!-- Grande vague du haut -->
          <path d="M230 0 C 245 80 330 130 390 210 C 450 290 430 380 340 420 C 260 455 180 470 100 500 C 50 518 0 540 0 540 L 0 0 Z" fill="url(#bz-wave-1)" />
          <!-- Vague du bas -->
          <path d="M0 575 C 90 530 180 540 250 575 C 320 610 420 600 500 560 L 500 640 L 0 640 Z" fill="url(#bz-wave-2)" />
          <!-- Liseré clair -->
          <path d="M500 330 C 430 360 400 430 420 500 C 435 555 470 580 500 585 Z" fill="url(#bz-wave-3)" />
          
        </svg>

        <div class="relative flex h-full flex-col p-6 sm:p-8 lg:p-12">
          <NuxtLink to="/" aria-label="Accueil BudgetZen" class="self-start"><AppLogo inverted /></NuxtLink>
          <p class="mt-auto font-display text-3xl font-extrabold leading-[1.05] tracking-tight text-white drop-shadow-sm sm:text-4xl lg:mb-0 lg:mt-36 lg:text-6xl" aria-hidden="true">
            {{ hero[0] }}<span class="hidden lg:inline"><br></span><span class="lg:hidden">&nbsp;</span>{{ hero[1] }}
          </p>
          <p class="hidden max-w-xs text-sm text-white/85 lg:mt-auto lg:block">Votre argent, enfin serein. Suivez vos dépenses, budgets et objectifs en toute simplicité.</p>
        </div>
      </aside>

      <!-- Volet formulaire -->
      <div class="relative flex flex-col justify-center px-6 py-10 sm:px-12 lg:px-16 lg:py-14">
        <div class="absolute right-3 top-3"><ThemeToggle /></div>
        <main class="w-full max-w-sm lg:max-w-md">
          <slot />
        </main>
      </div>
    </div>

    <p class="mt-6 text-center text-xs muted">
      <NuxtLink to="/privacy" class="hover:underline">Confidentialité</NuxtLink> ·
      <NuxtLink to="/terms" class="hover:underline">Conditions d'utilisation</NuxtLink>
    </p>
  </div>
</template>
