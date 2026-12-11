export interface Toast {
  id: number
  type: 'success' | 'error' | 'info' | 'warning'
  message: string
  action?: { label: string, onClick: () => void | Promise<void> }
  timeout: number
}

let seq = 0

/** Notifications toast (NOTIF-02). */
export function useToast() {
  const toasts = useState<Toast[]>('toasts', () => [])

  function dismiss(id: number) {
    toasts.value = toasts.value.filter(t => t.id !== id)
  }

  function push(t: Omit<Toast, 'id' | 'timeout'> & { timeout?: number }) {
    const id = ++seq
    const toast: Toast = { timeout: t.action ? 5000 : 3500, ...t, id }
    toasts.value = [...toasts.value.slice(-3), toast]
    if (toast.timeout > 0) setTimeout(() => dismiss(id), toast.timeout)
    return id
  }

  return {
    toasts,
    dismiss,
    push,
    success: (message: string, action?: Toast['action']) => push({ type: 'success', message, action }),
    error: (message: string) => push({ type: 'error', message, timeout: 6000 }),
    info: (message: string) => push({ type: 'info', message }),
    warning: (message: string) => push({ type: 'warning', message }),
  }
}
