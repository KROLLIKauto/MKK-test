<script setup lang="ts">
import type { TodoItem } from '../../../entities/note/model/types'

const props = defineProps<{ todo: TodoItem }>()

const emit = defineEmits<{
  'update:text': [id: string, text: string]
  toggle: [id: string]
  delete: [id: string]
}>()
</script>

<template>
  <div class="todo-item" :class="{ 'todo-item--done': todo.done }">
    <UCheckbox
      :model-value="todo.done"
      class="todo-item__checkbox"
      data-testid="todo-checkbox"
      @update:model-value="emit('toggle', todo.id)"
    />
    <UInput
      :model-value="todo.text"
      placeholder="Задача..."
      class="todo-item__input"
      :ui="{ base: 'todo-item__input-base' }"
      data-testid="todo-input"
      @update:model-value="(val: string) => emit('update:text', todo.id, val)"
    />
    <UButton
      icon="i-lucide-trash-2"
      color="neutral"
      variant="ghost"
      size="sm"
      class="todo-item__delete"
      aria-label="Удалить задачу"
      data-testid="todo-delete"
      @click="emit('delete', todo.id)"
    />
  </div>
</template>

<style lang="scss" scoped>
.todo-item {
  display: flex;
  align-items: center;
  gap: 0.5rem;

  &--done {
    .todo-item__input-base {
      text-decoration: line-through;
      opacity: 0.5;
    }
  }

  &__checkbox {
    flex-shrink: 0;
  }

  &__input {
    flex: 1;
    min-width: 0;
  }

  &__delete {
    flex-shrink: 0;
    opacity: 0;
    transition: opacity 0.15s ease;
  }

  &:hover &__delete,
  &:focus-within &__delete {
    opacity: 1;
  }
}
</style>
