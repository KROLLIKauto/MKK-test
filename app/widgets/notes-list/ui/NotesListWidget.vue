<script setup lang="ts">
const store = useNotesStore()
const router = useRouter()

function openCreate(): void {
  router.push(ROUTES.NEW_NOTE)
}

function openEdit(id: string): void {
  router.push(ROUTES.NOTE(id))
}

function handleToggleTodo(noteId: string, todoId: string): void {
  const note = store.getNoteById(noteId)
  if (!note) return
  const todos = deepClone(note.todos)
  store.saveNote({
    id: noteId,
    title: note.title,
    todos: todos.map(t => (t.id === todoId ? { ...t, done: !t.done } : t)),
  })
}
</script>

<template>
  <div class="notes-list">
    <header class="notes-list__header">
      <h1 class="notes-list__heading">Мои заметки</h1>
      <UButton
        icon="i-lucide-plus"
        label="Новая заметка"
        data-testid="create-note-btn"
        @click="openCreate"
      />
    </header>

    <div v-if="store.notes.length === 0" class="notes-list__empty" data-testid="empty-state">
      <UIcon name="i-lucide-notebook" class="notes-list__empty-icon" />
      <p class="notes-list__empty-text">Нет заметок. Создайте первую!</p>
    </div>

    <div v-else class="notes-list__grid">
      <div
        v-for="note in store.notes"
        :key="note.id"
        class="notes-list__card-wrapper"
        data-testid="note-card-wrapper"
      >
        <NoteCard
          :note="note"
          class="notes-list__card"
          @click="openEdit(note.id)"
          @toggle-todo="handleToggleTodo(note.id, $event)"
        />
        <NoteActionsMenu
          :note-id="note.id"
          class="notes-list__actions"
          @edit="openEdit(note.id)"
        />
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.notes-list {
  padding: $spacing-section $spacing-card;

  @media (min-width: $bp-md) {
    padding: $spacing-section;
  }

  &__header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: $spacing-section;
    gap: 1rem;
  }

  &__heading {
    font-size: $font-size-2xl;
    font-weight: 700;
    color: var(--ui-text-highlighted);
  }

  &__empty {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 1rem;
    padding: $spacing-section * 2;
    text-align: center;
  }

  &__empty-icon {
    font-size: 3rem;
    color: var(--ui-text-dimmed);
  }

  &__empty-text {
    font-size: $font-size-base;
    color: var(--ui-text-muted);
  }

  &__grid {
    display: grid;
    grid-template-columns: 1fr;
    gap: $spacing-card;

    @media (min-width: $bp-sm) {
      grid-template-columns: repeat(2, 1fr);
    }

    @media (min-width: $bp-lg) {
      grid-template-columns: repeat(3, 1fr);
    }
  }

  &__card-wrapper {
    position: relative;

    // Reveal action buttons when hovering the whole card area
    &:hover .notes-list__actions {
      opacity: 1;
    }
  }

  &__card {
    // Pass extra bottom padding as a CSS custom property that NoteCard reads.
    // This avoids :deep() crossing the component boundary to reach .note-card directly.
    --note-card-actions-pb: 2.75rem;
  }

  &__actions {
    position: absolute;
    bottom: 0.625rem;
    right: 0.625rem;
    display: flex;
    gap: 0.25rem;
    opacity: 0;
    transition: opacity 0.15s ease;
    // subtle bg so buttons stay readable over any card content
    background-color: var(--ui-bg-elevated);
    border-radius: $card-border-radius;
    padding: 0.25rem;
  }
}
</style>
