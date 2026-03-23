export default defineNuxtRouteMiddleware((to) => {
  const id = to.params.id as string

  if (id === 'new') return

  const store = useNotesStore()
  if (!store.getNoteById(id)) {
    return navigateTo(ROUTES.HOME, { replace: true })
  }
})
