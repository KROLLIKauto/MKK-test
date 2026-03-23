<template>
  <header class="app-header">
    <div class="app-header__inner">
      <NuxtLink :to="ROUTES.HOME" class="app-header__logo">
        <UIcon name="i-lucide-notebook-pen" class="app-header__logo-icon" />
        <span class="app-header__logo-text">Заметки</span>
      </NuxtLink>
    </div>
  </header>
</template>

<style lang="scss" scoped>
.app-header {
  height: $header-height;
  background-color: var(--ui-bg);
  border-bottom: 1px solid var(--ui-border);

  &__inner {
    max-width: 1280px;
    margin: 0 auto;
    padding: 0 $spacing-card;
    height: 100%;
    display: flex;
    align-items: center;

    @media (min-width: $bp-md) {
      padding: 0 $spacing-section;
    }
  }

  &__logo {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    background: none;
    border: none;
    cursor: pointer;
    padding: 0.375rem 0.5rem;
    border-radius: 0.5rem;
    transition: background-color 0.15s ease;
    color: var(--ui-text-highlighted);

    &:hover {
      background-color: var(--ui-bg-elevated);
    }
  }

  &__logo-icon {
    font-size: 1.5rem;
    color: var(--color-primary-500);
  }

  &__logo-text {
    font-size: $font-size-lg;
    font-weight: 700;
  }
}
</style>
