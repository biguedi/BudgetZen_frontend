<script setup lang="ts">
import type { NuxtError } from '#app'
const props = defineProps<{ error: NuxtError }>()
const user = useCurrentUser()
const is404 = computed(() => props.error.statusCode === 404)
</script>

<template>
  <div class="grid min-h-dvh place-items-center px-6 text-center">
    <div>
      <AppLogo class="justify-center" />
      <p class="mt-10 font-display text-7xl font-extrabold text-forest-600 dark:text-leaf">{{ error.statusCode }}</p>
      <h1 class="mt-2 text-xl font-bold">{{ is404 ? 'Page introuvable' : error.statusCode === 403 ? 'Accès refusé' : 'Une erreur est survenue' }}</h1>
      <p class="mt-2 muted">{{ is404 ? 'La page que vous cherchez n\'existe pas ou a été déplacée.' : error.statusMessage || error.message }}</p>
      <BaseButton class="mt-6" icon="lucide:house" @click="clearError({ redirect: user ? '/dashboard' : '/' })">Retour à l'accueil</BaseButton>
    </div>
  </div>
</template>
