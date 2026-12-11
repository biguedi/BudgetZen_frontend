/**
 * Initialisation côté client : thème, langue et préchargement des données quand l'utilisateur est connu.
 */
export default defineNuxtPlugin({
  name: 'budgetzen-init',
  dependsOn: ['nuxt-auth-sanctum'] as any,
  setup(nuxtApp) {
    const user = useCurrentUser()
    const { apply, set } = useTheme()
    apply()

    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => apply())

    watch(user, (u, old) => {
      const data = useDataStore()
      const notifications = useNotificationsStore()
      if (u) {
        if (u.theme) set(u.theme)
        const i18n = nuxtApp.$i18n as any
        if (i18n && u.locale && i18n.locale.value !== u.locale) i18n.setLocale(u.locale)
        document.documentElement.lang = u.locale || 'fr'
        if (!old || old.id !== u.id) {
          data.reset()
          if (u.onboarded) data.ensure().catch(() => {})
          notifications.startPolling()
        }
      }
      else if (old) {
        data.reset()
        notifications.stopPolling()
      }
    }, { immediate: true })
  },
})
