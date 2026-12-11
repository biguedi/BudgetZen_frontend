/** Pages réservées aux utilisateurs connectés ; redirige vers /onboarding si les premiers pas ne sont pas faits. */
export default defineNuxtRouteMiddleware((to) => {
  const user = useCurrentUser()
  if (!user.value) {
    return navigateTo({ path: '/login', query: to.fullPath !== '/dashboard' ? { redirect: to.fullPath } : {} }, { replace: true })
  }
  if (!user.value.onboarded && to.path !== '/onboarding') {
    return navigateTo('/onboarding', { replace: true })
  }
})
