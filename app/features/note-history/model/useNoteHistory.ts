import { ref, computed } from 'vue'
import type { NoteSnapshot } from '../../../entities/note/model/types'
import { deepClone } from '../../../shared/lib/deepClone'

const MAX_HISTORY = 50

export function useNoteHistory(initial: NoteSnapshot) {
  const past = ref<NoteSnapshot[]>([])
  const present = ref<NoteSnapshot>(deepClone(initial))
  const future = ref<NoteSnapshot[]>([])

  const canUndo = computed(() => past.value.length > 0)
  const canRedo = computed(() => future.value.length > 0)

  function push(next: NoteSnapshot): void {
    past.value.push(deepClone(present.value))
    if (past.value.length > MAX_HISTORY) {
      past.value.shift()
    }
    present.value = deepClone(next)
    future.value = []
  }

  function undo(): void {
    if (!canUndo.value) return
    future.value.push(deepClone(present.value))
    present.value = past.value.pop()!
  }

  function redo(): void {
    if (!canRedo.value) return
    past.value.push(deepClone(present.value))
    present.value = future.value.pop()!
  }

  function snapshot(): NoteSnapshot {
    return deepClone(present.value)
  }

  return { present, canUndo, canRedo, push, undo, redo, snapshot }
}
