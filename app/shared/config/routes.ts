export const ROUTES = {
  HOME: '/',
  NOTE: (id: string) => `/notes/${id}`,
  NEW_NOTE: '/notes/new',
} as const
