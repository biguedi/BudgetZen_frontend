<script setup lang="ts">
/**
 * Bascule clair ⇄ sombre (PROF-06). Le mode « automatique » reste disponible dans Paramètres › Préférences.
 * Si l'utilisateur est connecté, le choix est enregistré dans son profil.
 */
const { set, isDark } = useTheme()
const user = useCurrentUser()
const api = useApi()

function toggle() {
  const next = isDark.value ? 'light' : 'dark'
  set(next)
  if (user.value) {
    user.value = { ...user.value, theme: next }
    api.put('/user/profile', { theme: next }).catch(() => {})
  }
}
</script>

<template>
  <button
    type="button"
    class="grid size-11 place-items-center rounded-xl text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-night-line dark:hover:text-white"
    :aria-label="isDark ? 'Passer en mode clair' : 'Passer en mode sombre'"
    :title="isDark ? 'Mode clair' : 'Mode sombre'"
    @click="toggle"
  >
    <Icon :name="isDark ? 'lucide:sun' : 'lucide:moon'" class="size-5" aria-hidden="true" />
  </button>
</template>
