/** Pages réservées aux invités (connexion, inscription…). */
export default defineNuxtRouteMiddleware(() => {
  const user = useCurrentUser()
  if (user.value) return navigateTo(user.value.onboarded ? '/dashboard' : '/onboarding', { replace: true })
})
