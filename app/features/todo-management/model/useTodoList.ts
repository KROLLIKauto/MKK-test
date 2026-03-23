import { ref } from 'vue'
import type { TodoItem } from '../../../entities/note/model/types'
import { createTodoItem } from '../../../entities/note/model/noteFactory'
import { deepClone } from '../../../shared/lib/deepClone'

export function useTodoList(
  initialTodos: TodoItem[],
  onMutation: (todos: TodoItem[]) => void,
) {
  const todos = ref<TodoItem[]>(deepClone(initialTodos))

  function addTodo(): void {
    const next = [...todos.value, createTodoItem()]
    onMutation(next)
    todos.value = next
  }

  function updateTodo(id: string, text: string): void {
    const next = todos.value.map(t => (t.id === id ? { ...t, text } : t))
    onMutation(next)
    todos.value = next
  }

  function toggleTodo(id: string): void {
    const next = todos.value.map(t => (t.id === id ? { ...t, done: !t.done } : t))
    onMutation(next)
    todos.value = next
  }

  function deleteTodo(id: string): void {
    const next = todos.value.filter(t => t.id !== id)
    onMutation(next)
    todos.value = next
  }

  function syncFrom(incoming: TodoItem[]): void {
    todos.value = deepClone(incoming)
  }

  return { todos, addTodo, updateTodo, toggleTodo, deleteTodo, syncFrom }
}
