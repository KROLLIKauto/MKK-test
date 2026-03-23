<template>
  <div class="layout">
    <AppHeader class="layout__header" />
    <main class="layout__main">
      <slot />
    </main>
  </div>
</template>

<style lang="scss" scoped>
.layout {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background-color: var(--ui-bg-muted);

  &__header {
    position: sticky;
    top: 0;
    z-index: 50;
  }

  &__main {
    flex: 1;
    display: flex;
    flex-direction: column;
  }
}
</style>
