interface ConfirmOptions {
  title: string
  message?: string
  confirmLabel?: string
  cancelLabel?: string
  danger?: boolean
}

interface ConfirmState extends ConfirmOptions { open: boolean, resolve?: (v: boolean) => void }

/** Boîte de confirmation promise-based : `if (await confirm({...})) ...` */
export function useConfirm() {
  const state = useState<ConfirmState>('confirm-dialog', () => ({ open: false, title: '' }))

  function confirm(options: ConfirmOptions): Promise<boolean> {
    return new Promise((resolve) => {
      state.value = { ...options, open: true, resolve }
    })
  }

  function answer(value: boolean) {
    state.value.resolve?.(value)
    state.value = { ...state.value, open: false, resolve: undefined }
  }

  return { state, confirm, answer }
}
