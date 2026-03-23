import type { ConfirmDialogOptions } from '../../confirm-dialog/model/useConfirmDialog'
import { useNotesStore } from '../../../entities/note/model/useNotesStore'

type ConfirmFn = (options: ConfirmDialogOptions) => Promise<boolean>

export function useDeleteNote(confirmFn: ConfirmFn) {
  const store = useNotesStore()

  async function deleteNote(id: string, onSuccess?: () => void): Promise<void> {
    const confirmed = await confirmFn({
      title: 'Удалить заметку?',
      description: 'Это действие нельзя отменить.',
      confirmLabel: 'Удалить',
      cancelLabel: 'Отмена',
    })
    if (!confirmed) return
    store.deleteNote(id)
    onSuccess?.()
  }

  return { deleteNote }
}
