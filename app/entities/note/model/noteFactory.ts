import type { Note, TodoItem } from './types'

export function createTodoItem(text = ''): TodoItem {
  return {
    id: crypto.randomUUID(),
    text,
    done: false,
  }
}

export function createNote(partial?: Partial<Pick<Note, 'title' | 'todos'>>): Note {
  const now = Date.now()
  return {
    id: crypto.randomUUID(),
    title: partial?.title ?? '',
    todos: partial?.todos ?? [],
    createdAt: now,
    updatedAt: now,
  }
}
