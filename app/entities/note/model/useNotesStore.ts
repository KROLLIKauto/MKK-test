import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { Note } from './types'

/** Returns true when a value looks like a valid Note object. */
function isValidNote(n: unknown): n is Note {
  if (!n || typeof n !== 'object') return false
  const obj = n as Record<string, unknown>
  return (
    typeof obj.id === 'string'
    && typeof obj.title === 'string'
    && Array.isArray(obj.todos)
    && typeof obj.createdAt === 'number'
    && typeof obj.updatedAt === 'number'
  )
}

export const useNotesStore = defineStore(
  'notes',
  () => {
    const notes = ref<Note[]>([])

    function getNoteById(id: string): Note | undefined {
      return notes.value.find(n => n.id === id)
    }

    function addNote(note: Note): void {
      notes.value.unshift(note)
    }

    function saveNote(updated: Pick<Note, 'id' | 'title' | 'todos'>): void {
      const note = notes.value.find(n => n.id === updated.id)
      if (!note) return
      // Mutate properties in place so Vue only re-renders what changed,
      // rather than replacing the whole object reference with a spread.
      note.title = updated.title
      note.todos = updated.todos
      note.updatedAt = Date.now()
    }

    function deleteNote(id: string): void {
      notes.value = notes.value.filter(n => n.id !== id)
    }

    return { notes, getNoteById, addNote, saveNote, deleteNote }
  },
  {
    persist: {
      // Drop any localStorage entries that don't match the Note schema so
      // corrupted or schema-changed data never causes a runtime crash.
      afterRestore: (ctx) => {
        const store = ctx.store
        if (!Array.isArray(store.notes)) {
          store.notes = []
          return
        }
        store.notes = store.notes.filter(isValidNote)
      },
    },
  },
)
