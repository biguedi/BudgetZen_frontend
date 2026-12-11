import { acceptHMRUpdate, defineStore } from 'pinia'
import type { Transaction } from '~/types'

/** État de l'interface : formulaire de transaction (ajout rapide), virement, menu mobile. */
export const useUiStore = defineStore('ui', () => {
  const transactionForm = reactive<{ open: boolean, transaction: Transaction | null, duplicate: boolean, presetType: 'expense' | 'income' }>({
    open: false,
    transaction: null,
    duplicate: false,
    presetType: 'expense',
  })
  const transferOpen = ref(false)
  const mobileMenuOpen = ref(false)

  /** Menu latéral replié (ordinateur), mémorisé dans le navigateur. */
  const sidebarCollapsed = ref(import.meta.client && localStorage.getItem('bz-sidebar') === 'collapsed')
  function toggleSidebar() {
    sidebarCollapsed.value = !sidebarCollapsed.value
    localStorage.setItem('bz-sidebar', sidebarCollapsed.value ? 'collapsed' : 'expanded')
  }

  function openNewTransaction(type: 'expense' | 'income' = 'expense') {
    Object.assign(transactionForm, { open: true, transaction: null, duplicate: false, presetType: type })
  }

  function openEditTransaction(t: Transaction) {
    Object.assign(transactionForm, { open: true, transaction: t, duplicate: false })
  }

  /** TRX-07 : préremplit le formulaire avec la même transaction, date du jour. */
  function openDuplicateTransaction(t: Transaction) {
    Object.assign(transactionForm, { open: true, transaction: t, duplicate: true })
  }

  function closeTransaction() {
    transactionForm.open = false
  }

  return { transactionForm, transferOpen, mobileMenuOpen, sidebarCollapsed, toggleSidebar, openNewTransaction, openEditTransaction, openDuplicateTransaction, closeTransaction }
})

// Rechargement à chaud : les modifications du store s'appliquent sans recharger la page.
if (import.meta.hot) import.meta.hot.accept(acceptHMRUpdate(useUiStore, import.meta.hot))
