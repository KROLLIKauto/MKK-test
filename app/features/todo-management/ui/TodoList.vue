<script setup lang="ts">
import type { TodoItem } from '../../../entities/note/model/types'

defineProps<{ todos: TodoItem[] }>()

const emit = defineEmits<{
  'update:text': [id: string, text: string]
  toggle: [id: string]
  delete: [id: string]
  add: []
}>()
</script>

<template>
  <div class="todo-list">
    <TransitionGroup name="todo-slide" tag="div" class="todo-list__items">
      <TodoItem
        v-for="todo in todos"
        :key="todo.id"
        :todo="todo"
        class="todo-list__item"
        @update:text="(id, text) => emit('update:text', id, text)"
        @toggle="id => emit('toggle', id)"
        @delete="id => emit('delete', id)"
      />
    </TransitionGroup>

    <UButton
      icon="i-lucide-plus"
      variant="ghost"
      color="neutral"
      size="sm"
      label="Добавить задачу"
      class="todo-list__add-btn"
      data-testid="add-todo-btn"
      @click="emit('add')"
    />
  </div>
</template>

<style lang="scss" scoped>
.todo-list {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;

  &__items {
    display: flex;
    flex-direction: column;
    gap: 0.375rem;
  }

  .todo-slide-enter-active,
  .todo-slide-leave-active {
    transition: all 0.2s ease;
  }

  .todo-slide-enter-from,
  .todo-slide-leave-to {
    opacity: 0;
    transform: translateX(-8px);
  }

  &__add-btn {
    align-self: flex-start;
    margin-top: 0.25rem;
  }
}
</style>
