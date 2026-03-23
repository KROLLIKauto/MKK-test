import { fileURLToPath } from 'node:url'
import { resolve } from 'node:path'

const rootDir = fileURLToPath(new URL('.', import.meta.url))

// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-01-01',

  ssr: false,

  css: ['~/assets/css/main.css'],

  modules: [
    '@nuxt/ui',
    '@pinia/nuxt',
    // pinia-plugin-persistedstate регистрируется вручную через плагин
    // чтобы гарантировать правильный порядок инициализации ($pinia должен быть готов)
  ],

  components: [
    { path: '~/shared/ui', pathPrefix: false },
    { path: '~/entities/note/ui', pathPrefix: false },
    { path: '~/features/note-actions/ui', pathPrefix: false },
    { path: '~/features/todo-management/ui', pathPrefix: false },
    { path: '~/features/confirm-dialog/ui', pathPrefix: false },
    { path: '~/widgets/notes-list/ui', pathPrefix: false },
    { path: '~/widgets/note-editor/ui', pathPrefix: false },
  ],

  imports: {
    dirs: [
      'shared/config',
      'shared/lib',
      'entities/note/model',
      'features/note-actions/model',
      'features/todo-management/model',
      'features/note-history/model',
      'features/confirm-dialog/model',
    ],
  },

  vite: {
    css: {
      preprocessorOptions: {
        scss: {
          // Абсолютный путь — гарантированно резолвится Dart Sass без Vite alias
          additionalData: `@use "${resolve(rootDir, 'app/assets/scss/_variables').replace(/\\/g, '/')}" as *;`,
        },
      },
    },
  },

  typescript: {
    strict: true,
    typeCheck: false,
  },
})
