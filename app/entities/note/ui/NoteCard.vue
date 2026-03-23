<script setup lang="ts">
import type { Note } from '../model/types'

const props = defineProps<{ note: Note }>()
const emit = defineEmits<{ 'toggle-todo': [id: string] }>()

const PREVIEW_LIMIT = 3

const previewTodos = computed(() => props.note.todos.slice(0, PREVIEW_LIMIT))
const hiddenCount = computed(() => Math.max(0, props.note.todos.length - PREVIEW_LIMIT))
</script>

<template>
  <div class="note-card">
    <h3 class="note-card__title">{{ note.title || 'Без названия' }}</h3>

    <ul v-if="previewTodos.length" class="note-card__todos">
      <li
        v-for="todo in previewTodos"
        :key="todo.id"
        class="note-card__todo-item"
        :class="{ 'note-card__todo-item--done': todo.done }"
        data-testid="todo-preview-item"
      >
        <span
          class="note-card__todo-check"
          role="checkbox"
          :aria-checked="todo.done"
          @click.stop="emit('toggle-todo', todo.id)"
        >{{ todo.done ? '☑' : '☐' }}</span>
        <span class="note-card__todo-text">{{ todo.text || '(пусто)' }}</span>
      </li>
    </ul>

    <p v-if="hiddenCount > 0" class="note-card__more" data-testid="more-indicator">
      +{{ hiddenCount }} ещё
    </p>

    <p v-if="!previewTodos.length" class="note-card__empty">
      Нет задач
    </p>
  </div>
</template>

<style lang="scss" scoped>
.note-card {
  // --note-card-actions-pb is set by parent widgets that overlay action buttons
  // at the bottom of the card, so the content doesn't get covered.
  padding: $spacing-card $spacing-card var(--note-card-actions-pb, $spacing-card);
  border-radius: $card-border-radius;
  background-color: var(--ui-bg-elevated);
  border: 1px solid var(--ui-border);
  min-height: $card-min-height;
  transition: $card-transition;
  cursor: pointer;

  &:hover {
    border-color: var(--ui-border-accented);
    box-shadow: 0 4px 16px rgba(0, 0, 0, 0.08);
    transform: translateY(-2px);
  }

  &__title {
    font-size: $font-size-lg;
    font-weight: 600;
    margin-bottom: 0.75rem;
    color: var(--ui-text-highlighted);
    word-break: break-word;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }

  &__todos {
    list-style: none;
    padding: 0;
    margin: 0;
    display: flex;
    flex-direction: column;
    gap: 0.375rem;
  }

  &__todo-item {
    display: flex;
    align-items: flex-start;
    gap: 0.375rem;
    font-size: $font-size-sm;
    color: var(--ui-text-muted);

    &--done {
      .note-card__todo-text {
        text-decoration: line-through;
        opacity: 0.5;
      }
    }
  }

  &__todo-check {
    flex-shrink: 0;
    font-size: $font-size-sm;
    color: var(--ui-text-dimmed);
    cursor: pointer;
    user-select: none;

    &:hover {
      color: var(--ui-text);
    }
  }

  &__todo-text {
    word-break: break-word;
    line-height: 1.4;
  }

  &__more {
    margin-top: 0.5rem;
    font-size: $font-size-xs;
    color: var(--ui-text-dimmed);
  }

  &__empty {
    font-size: $font-size-sm;
    color: var(--ui-text-dimmed);
    font-style: italic;
  }
}
</style>
