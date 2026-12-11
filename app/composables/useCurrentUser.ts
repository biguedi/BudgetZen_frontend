import type { User } from '~/types'

/** Utilisateur connecté (typé). */
export const useCurrentUser = () => useSanctumUser<User>()
