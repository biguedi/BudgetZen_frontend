/** Pages réservées aux administrateurs. */
export default defineNuxtRouteMiddleware(() => {
  const user = useCurrentUser()
  if (!user.value) return navigateTo('/login', { replace: true })
  if (user.value.role !== 'admin') return abortNavigation(createError({ statusCode: 403, statusMessage: 'Accès réservé aux administrateurs.' }))
})
