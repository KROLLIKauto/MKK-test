<script setup lang="ts">
const props = defineProps<{ noteId: string }>()
const emit = defineEmits<{ edit: [] }>()

const { confirm } = useConfirmDialog()
const { deleteNote } = useDeleteNote(confirm)
</script>

<template>
  <div class="note-actions">
    <UButton
      icon="i-lucide-pencil"
      color="neutral"
      variant="ghost"
      size="sm"
      aria-label="Редактировать заметку"
      data-testid="edit-btn"
      @click="emit('edit')"
    />
    <UButton
      icon="i-lucide-trash-2"
      color="error"
      variant="ghost"
      size="sm"
      aria-label="Удалить заметку"
      data-testid="delete-btn"
      @click="deleteNote(props.noteId)"
    />
  </div>
</template>

<style lang="scss" scoped>
.note-actions {
  display: flex;
  gap: 0.25rem;
  align-items: center;
}
</style>
