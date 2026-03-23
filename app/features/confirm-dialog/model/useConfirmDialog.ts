import { ref, readonly } from 'vue'

export interface ConfirmDialogOptions {
  title: string
  description?: string
  confirmLabel?: string
  cancelLabel?: string
}

const _isOpen = ref(false)
const _options = ref<ConfirmDialogOptions>({ title: '' })
let _resolve: ((value: boolean) => void) | null = null

export function useConfirmDialog() {
  const isOpen = readonly(_isOpen)
  const options = readonly(_options)

  function confirm(opts: ConfirmDialogOptions): Promise<boolean> {
    if (_isOpen.value) return Promise.resolve(false)
    _options.value = opts
    _isOpen.value = true
    return new Promise((resolve) => {
      _resolve = resolve
    })
  }

  function close(value: boolean): void {
    _isOpen.value = false
    _resolve?.(value)
    _resolve = null
  }

  return { isOpen, options, confirm, close }
}
