<script setup lang="ts">
const { isOpen, options, close } = useConfirmDialog()
</script>

<template>
  <UModal
    :open="isOpen"
    :title="options.title"
    :description="options.description"
    :dismissible="false"
  >
    <template #footer>
      <div class="confirm-dialog__footer">
        <UButton
          variant="ghost"
          color="neutral"
          :label="options.cancelLabel ?? 'Отмена'"
          @click="close(false)"
        />
        <UButton
          color="error"
          :label="options.confirmLabel ?? 'Подтвердить'"
          @click="close(true)"
        />
      </div>
    </template>
  </UModal>
</template>

<style lang="scss" scoped>
.confirm-dialog {
  &__footer {
    display: flex;
    justify-content: flex-end;
    gap: 0.75rem;
    width: 100%;
  }
}
</style>
