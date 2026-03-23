<script setup lang="ts">
import { createNote } from '../../../entities/note/model/noteFactory'

const route = useRoute()
const router = useRouter()
const store = useNotesStore()
const { confirm } = useConfirmDialog()
const { deleteNote } = useDeleteNote(confirm)

const isNew = computed(() => route.params.id === 'new')

const existingNote = computed(() =>
  isNew.value ? null : store.getNoteById(route.params.id as string),
)

const draft = isNew.value
  ? createNote()
  : deepClone(existingNote.value ?? createNote())

const history = useNoteHistory({ title: draft.title, todos: draft.todos })
const originalSnapshot = deepClone({ title: draft.title, todos: draft.todos })

const { todos, addTodo, updateTodo, toggleTodo, deleteTodo, syncFrom } = useTodoList(
  draft.todos,
  (nextTodos) => {
    history.push({ title: history.present.value.title, todos: nextTodos })
  },
)

const localTitle = ref(draft.title)

function onTitleChange(val: string): void {
  history.push({ title: val, todos: history.present.value.todos })
  localTitle.value = val
}

function syncFromHistory(): void {
  localTitle.value = history.present.value.title
  syncFrom(history.present.value.todos)
}

function handleUndo(): void {
  history.undo()
  syncFromHistory()
}

function handleRedo(): void {
  history.redo()
  syncFromHistory()
}

function handleKeydown(e: KeyboardEvent): void {
  // navigator.platform is deprecated — userAgent is the recommended alternative
  const isMac = /Mac|iPhone|iPad|iPod/.test(navigator.userAgent)
  const ctrl = isMac ? e.metaKey : e.ctrlKey
  if (!ctrl) return

  if (e.shiftKey && e.key === 'Z') {
    e.preventDefault()
    handleRedo()
  }
  else if (e.key === 'z') {
    e.preventDefault()
    handleUndo()
  }
}

onMounted(() => document.addEventListener('keydown', handleKeydown))
onUnmounted(() => document.removeEventListener('keydown', handleKeydown))

function hasChanges(): boolean {
  const current = { title: localTitle.value, todos: todos.value }
  return JSON.stringify(current) !== JSON.stringify(originalSnapshot)
}

function handleSave(): void {
  const updated = { title: localTitle.value, todos: todos.value }
  if (isNew.value) {
    store.addNote({ ...draft, ...updated })
  }
  else {
    store.saveNote({ id: draft.id, ...updated })
  }
  router.push(ROUTES.HOME)
}

async function handleCancel(): Promise<void> {
  if (hasChanges()) {
    const confirmed = await confirm({
      title: 'Отменить изменения?',
      description: 'Несохранённые изменения будут потеряны.',
      confirmLabel: 'Отменить',
      cancelLabel: 'Продолжить редактирование',
    })
    if (!confirmed) return
  }
  router.push(ROUTES.HOME)
}

async function handleDelete(): Promise<void> {
  await deleteNote(draft.id, () => router.push(ROUTES.HOME))
}
</script>

<template>
  <div class="note-editor">
    <div class="note-editor__toolbar">
      <div class="note-editor__toolbar-left">
        <UButton
          icon="i-lucide-arrow-left"
          color="neutral"
          variant="ghost"
          aria-label="Назад"
          @click="handleCancel"
        />
        <h2 class="note-editor__toolbar-title">
          {{ isNew ? 'Новая заметка' : 'Редактирование' }}
        </h2>
      </div>

      <div class="note-editor__toolbar-right">
        <UButton
          icon="i-lucide-undo-2"
          color="neutral"
          variant="ghost"
          size="sm"
          :disabled="!history.canUndo.value"
          aria-label="Отменить (Ctrl+Z)"
          data-testid="undo-btn"
          @click="handleUndo"
        />
        <UButton
          icon="i-lucide-redo-2"
          color="neutral"
          variant="ghost"
          size="sm"
          :disabled="!history.canRedo.value"
          aria-label="Повторить (Ctrl+Shift+Z)"
          data-testid="redo-btn"
          @click="handleRedo"
        />

        <USeparator orientation="vertical" class="note-editor__separator" />

        <UButton
          v-if="!isNew"
          icon="i-lucide-trash-2"
          color="error"
          variant="ghost"
          size="sm"
          label="Удалить"
          data-testid="delete-note-btn"
          @click="handleDelete"
        />
        <UButton
          color="neutral"
          variant="outline"
          label="Отмена"
          data-testid="cancel-btn"
          @click="handleCancel"
        />
        <UButton
          icon="i-lucide-save"
          label="Сохранить"
          data-testid="save-btn"
          @click="handleSave"
        />
      </div>
    </div>

    <div class="note-editor__body">
      <UInput
        :model-value="localTitle"
        placeholder="Название заметки..."
        class="note-editor__title-input"
        size="xl"
        data-testid="title-input"
        @update:model-value="onTitleChange"
      />

      <div class="note-editor__todos">
        <h3 class="note-editor__todos-label">Задачи</h3>
        <TodoList
          :todos="todos"
          @update:text="updateTodo"
          @toggle="toggleTodo"
          @delete="deleteTodo"
          @add="addTodo"
        />
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.note-editor {
  display: flex;
  flex-direction: column;
  min-height: calc(100vh - 64px);

  &__toolbar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0.75rem $spacing-card;
    border-bottom: 1px solid var(--ui-border);
    gap: 1rem;
    flex-wrap: wrap;
    position: sticky;
    top: 64px;
    background-color: var(--ui-bg);
    z-index: 10;

    @media (min-width: $bp-md) {
      padding: 0.75rem $spacing-section;
    }
  }

  &__toolbar-left {
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }

  &__toolbar-title {
    font-size: $font-size-base;
    font-weight: 600;
    color: var(--ui-text-muted);

    @media (min-width: $bp-sm) {
      font-size: $font-size-lg;
    }
  }

  &__toolbar-right {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    flex-wrap: wrap;
  }

  &__separator {
    height: 1.5rem;
    margin: 0 0.25rem;
  }

  &__body {
    flex: 1;
    padding: $spacing-section $spacing-card;
    display: flex;
    flex-direction: column;
    gap: $spacing-section;
    max-width: 800px;
    width: 100%;
    margin: 0 auto;

    @media (min-width: $bp-md) {
      padding: $spacing-section;
    }
  }

  &__title-input {
    // :deep targets the inner <input> rendered by UInput so we can override its
    // font size without resorting to !important.
    :deep(input) {
      font-size: $font-size-xl;
      font-weight: 600;
    }
  }

  &__todos {
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
  }

  &__todos-label {
    font-size: $font-size-sm;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    color: var(--ui-text-muted);
  }
}
</style>
