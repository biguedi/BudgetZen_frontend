import { acceptHMRUpdate, defineStore } from 'pinia'
import type { AppNotification } from '~/types'

/** Notifications dans l'application (NOTIF-01). */
export const useNotificationsStore = defineStore('notifications', () => {
  const api = useApi()
  const items = ref<AppNotification[]>([])
  const unread = ref(0)
  let timer: ReturnType<typeof setInterval> | null = null

  async function fetch() {
    try {
      const res = await api.get<{ data: AppNotification[], meta: { unread_count: number } }>('/notifications')
      items.value = res.data
      unread.value = res.meta.unread_count
    }
    catch { /* silencieux */ }
  }

  async function markRead(ids?: string[]) {
    const res = await api.post<{ unread_count: number }>('/notifications/read', { ids })
    unread.value = res.unread_count
    const now = new Date().toISOString()
    items.value = items.value.map(n => (!ids || ids.includes(n.id) ? { ...n, read_at: n.read_at ?? now } : n))
  }

  async function remove(id: string) {
    await api.del(`/notifications/${id}`)
    const n = items.value.find(i => i.id === id)
    items.value = items.value.filter(i => i.id !== id)
    if (n && !n.read_at) unread.value = Math.max(0, unread.value - 1)
  }

  function startPolling() {
    fetch()
    if (!timer) timer = setInterval(fetch, 60_000)
  }

  function stopPolling() {
    if (timer) clearInterval(timer)
    timer = null
    items.value = []
    unread.value = 0
  }

  return { items, unread, fetch, markRead, remove, startPolling, stopPolling }
})

// Rechargement à chaud : les modifications du store s'appliquent sans recharger la page.
if (import.meta.hot) import.meta.hot.accept(acceptHMRUpdate(useNotificationsStore, import.meta.hot))
