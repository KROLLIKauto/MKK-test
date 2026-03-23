# Notes SPA

Приложение для управления заметками с todo-листами. Реализовано в виде SPA на Nuxt 4.

---

## Стек

| Категория | Технология |
|---|---|
| Фреймворк | [Nuxt 4](https://nuxt.com) + Vue 3 Composition API |
| UI-библиотека | [Nuxt UI v3](https://ui.nuxt.com) (Tailwind CSS v4 + Reka UI) |
| Стейт-менеджер | [Pinia](https://pinia.vuejs.org) |
| Персистентность | [pinia-plugin-persistedstate](https://prazdevs.github.io/pinia-plugin-persistedstate/) |
| Стили | SCSS + Tailwind CSS v4 |
| Тесты | [Vitest 3](https://vitest.dev) + [@nuxt/test-utils](https://nuxt.com/docs/getting-started/testing) + [@vue/test-utils](https://test-utils.vuejs.org) |
| Деплой | Docker (Node 22 Alpine → Nginx 1.27 Alpine) |

---

## Быстрый старт

### Docker (рекомендуется)

```bash
docker compose up
```

Приложение будет доступно на [http://localhost:3000](http://localhost:3000).

### Локальная разработка

Требуется **Node.js >= 20.12.0**.

```bash
npm install
npm run dev          # http://localhost:3000
```

---

## Команды

```bash
npm run dev          # Dev-сервер с hot-reload
npm run generate     # Статическая сборка SPA в .output/public/
npm run preview      # Предпросмотр статической сборки

npm run test:unit        # Юнит-тесты (64 теста, Node env, быстро)
npm run test:unit:watch  # Юнит-тесты в watch-режиме
npm run test:components  # Тесты компонентов (34 теста, Nuxt env)
npm run test             # Все тесты последовательно (98 тестов)

npm run typecheck    # Проверка типов TypeScript
```

---

## Архитектура

Проект следует методологии **Feature-Sliced Design (FSD)**. Слои FSD размещены внутри директории `app/` (source dir Nuxt 4):

```
app/
├── entities/          ← бизнес-сущности
│   └── note/
│       ├── model/     ← типы, фабрики, Pinia store
│       └── ui/        ← NoteCard (превью заметки)
│
├── features/          ← пользовательские взаимодействия
│   ├── confirm-dialog/    ← многоразовое модальное подтверждение
│   ├── note-actions/      ← удаление заметки (с подтверждением)
│   ├── note-history/      ← undo/redo (снапшот-паттерн)
│   └── todo-management/   ← CRUD задач (TodoItem, TodoList)
│
├── widgets/           ← сложные блоки, встраиваемые в страницы
│   ├── notes-list/    ← сетка заметок на главной
│   └── note-editor/   ← редактор заметки с тулбаром
│
├── pages/             ← Nuxt file-based routing (тонкие обёртки)
│   ├── index.vue          → /
│   └── notes/[id].vue     → /notes/new  |  /notes/:uuid
│
├── middleware/        ← validate-note (редирект при несуществующем id)
├── layouts/           ← дефолтный layout с AppHeader
├── shared/            ← утилиты, конфиг роутов, AppHeader
└── assets/
    ├── css/main.css   ← @import "tailwindcss"; @import "@nuxt/ui";
    └── scss/_variables.scss  ← SCSS-переменные (типографика, брейкпоинты, карточки)
```

### Регистрация FSD-слоёв в Nuxt

Нестандартные директории регистрируются в `nuxt.config.ts` явно, что даёт Nuxt auto-import:

```ts
components: [
  { path: '~/entities/note/ui', pathPrefix: false },
  { path: '~/features/note-actions/ui', pathPrefix: false },
  // ...
]
imports: {
  dirs: ['entities/note/model', 'features/*/model', 'shared/config', 'shared/lib']
}
```

---

## Функциональность

### Главная страница (`/`)

- Сетка всех заметок (адаптивная: 1 / 2 / 3 колонки)
- Превью каждой заметки: название + не более 3 пунктов todo (без интерактивности)
- Кнопки: перейти к созданию, перейти к редактированию, удалить (с подтверждением)

### Страница редактирования (`/notes/new`, `/notes/:id`)

- Создание новой заметки или редактирование существующей — один маршрут
- Редактирование названия и списка задач
- Отметка задач как выполненных
- Добавление / удаление / редактирование задач
- Сохранение / отмена (с подтверждением при наличии несохранённых изменений)
- Удаление заметки (с подтверждением)
- Undo / Redo

---

## Undo / Redo

Реализовано через **снапшот-паттерн** в `features/note-history/model/useNoteHistory.ts`.

```
past[]  →  present  →  future[]
```

- Каждое изменение (названия или задачи) вызывает `history.push(newSnapshot)`
- **Ctrl+Z** (или **Cmd+Z** на macOS) — `history.undo()` + синхронизация локальных ref'ов
- **Shift+Ctrl+Z** (или **Shift+Cmd+Z**) — `history.redo()`
- История ограничена 50 записями
- Все снапшоты клонируются через `deepClone()` (JSON round-trip) — `structuredClone` не подходит, так как Vue оборачивает реактивные объекты в Proxy, которые он не умеет копировать

Редактор работает с **локальным черновиком** — Pinia store не затрагивается до нажатия «Сохранить». Это позволяет свободно отменять изменения без загрязнения localStorage.

---

## Подтверждения

Все деструктивные операции (удаление, отмена редактирования) требуют подтверждения через модальное окно. **`window.alert` и `window.confirm` не используются.**

`features/confirm-dialog/model/useConfirmDialog.ts` — реактивный синглтон, возвращающий `Promise<boolean>`:

```ts
const confirmed = await confirm({
  title: 'Удалить заметку?',
  description: 'Это действие нельзя отменить.',
  confirmLabel: 'Удалить',
})
if (confirmed) store.deleteNote(id)
```

`ConfirmDialog.vue` монтируется один раз в `app.vue` и отображается глобально.

---

## Персистентность

Данные сохраняются в **localStorage** автоматически через `pinia-plugin-persistedstate`:

```ts
// entities/note/model/useNotesStore.ts
export const useNotesStore = defineStore('notes', () => { ... }, {
  persist: true,  // весь state → localStorage['notes']
})
```

После перезагрузки страницы все заметки восстанавливаются без дополнительного кода. При десериализации данные валидируются через `afterRestore`-хук — повреждённые записи отфильтровываются.

---

## SCSS + Tailwind CSS v4

Tailwind v4 работает как Vite-плагин и обрабатывает только CSS-энтрипоинт (`assets/css/main.css`). SCSS используется в `<style lang="scss">` компонентов для структурных стилей (BEM, hover-состояния, анимации).

SCSS-переменные инжектируются глобально через Vite:

```ts
// nuxt.config.ts
vite: {
  css: {
    preprocessorOptions: {
      scss: {
        additionalData: `@use "~/assets/scss/_variables" as *;`
      }
    }
  }
}
```

Правило: SCSS-файлы **не импортируют Tailwind**; Tailwind-классы не ссылаются на SCSS-переменные. Системы не пересекаются.

---

## Тестирование

### Юнит-тесты (`tests/unit/`, Node env)

Тестируют чистую логику без браузера и Nuxt:

| Файл | Тестов | Что проверяет |
|---|---|---|
| `noteFactory.test.ts` | 10 | Форма создаваемых объектов, уникальность ID |
| `useNotesStore.test.ts` | 11 | addNote, deleteNote, saveNote, getNoteById |
| `useNoteHistory.test.ts` | 17 | push/undo/redo переходы, ограничение в 50 записей, иммутабельность снапшотов |
| `useConfirmDialog.test.ts` | 7 | Promise резолвится true/false, открытие/закрытие, конкурентные вызовы |
| `useTodoList.test.ts` | 14 | add/update/toggle/delete, onMutation callback, syncFrom |
| `useDeleteNote.test.ts` | 5 | Подтверждение, удаление из store, onSuccess callback |

### Тесты компонентов (`tests/components/`, Nuxt env)

Монтируют реальные компоненты через `mountSuspended` из `@nuxt/test-utils`:

| Файл | Тестов | Что проверяет |
|---|---|---|
| `NoteCard.test.ts` | 9 | Максимум 3 задачи в превью, "+N ещё", стили выполненных задач, toggle-todo emit |
| `TodoItem.test.ts` | 7 | Пропсы checkbox/input, emit при toggle/delete |
| `NotesListWidget.test.ts` | 5 | Пустое состояние, рендер карточек, навигация |
| `NoteEditorWidget.test.ts` | 13 | Undo/redo кнопки, Ctrl+Z/Shift+Ctrl+Z, save (new vs edit), cancel с подтверждением |

```bash
npm run test:unit       # ~400ms, без Nuxt
npm run test:components # Nuxt env, все 34 теста компонентов
npm run test            # 98 тестов суммарно
```

---

## Docker

**Multi-stage сборка:**

```
Stage 1 (builder): node:22-alpine
  → npm ci          (lockfile enforcement)
  → nuxt generate   →  .output/public/  (статический SPA)

Stage 2 (production): nginx:1.27-alpine
  → копирует .output/public/ в /usr/share/nginx/html
  → nginx.conf: try_files $uri /index.html (SPA-роутинг)
```

Итоговый образ ~25 МБ, Node.js в продакшне не нужен.

```bash
docker compose up          # сборка + запуск на :3000
docker compose build       # только сборка
```

---

## Структура файлов

```
testovoe-for-nikita/
├── app/
│   ├── app.vue                          # <UApp> + <NuxtLayout> + <ConfirmDialog>
│   ├── app.config.ts                    # Nuxt UI тема (primary: blue, neutral: zinc)
│   ├── assets/
│   │   ├── css/main.css                 # Tailwind + Nuxt UI imports
│   │   └── scss/_variables.scss         # Глобальные SCSS-переменные
│   ├── layouts/default.vue              # AppHeader + <slot>
│   ├── middleware/
│   │   └── validate-note.ts             # Редирект при несуществующем id заметки
│   ├── plugins/
│   │   └── pinia-persist.client.ts      # Регистрация pinia-plugin-persistedstate
│   ├── pages/
│   │   ├── index.vue                    # Главная страница
│   │   └── notes/[id].vue              # Редактирование / создание
│   ├── entities/note/
│   │   ├── model/types.ts               # Note, TodoItem, NoteSnapshot
│   │   ├── model/noteFactory.ts         # createNote(), createTodoItem()
│   │   ├── model/useNotesStore.ts       # Pinia store (persist: true)
│   │   └── ui/NoteCard.vue              # Карточка-превью
│   ├── features/
│   │   ├── confirm-dialog/              # useConfirmDialog + ConfirmDialog.vue
│   │   ├── note-actions/                # useDeleteNote + NoteActionsMenu.vue
│   │   ├── note-history/                # useNoteHistory (undo/redo)
│   │   └── todo-management/             # useTodoList + TodoItem.vue + TodoList.vue
│   ├── widgets/
│   │   ├── notes-list/ui/NotesListWidget.vue
│   │   └── note-editor/ui/NoteEditorWidget.vue
│   └── shared/
│       ├── ui/AppHeader.vue
│       ├── lib/deepClone.ts             # JSON round-trip клонирование (strips Vue Proxy)
│       └── config/routes.ts
├── tests/
│   ├── unit/                            # Юнит-тесты (Node env, 64 теста)
│   └── components/                      # Тесты компонентов (Nuxt env, 34 теста)
├── Dockerfile
├── docker-compose.yml
├── .dockerignore
├── nginx.conf
├── nuxt.config.ts
├── vitest.unit.config.ts                # Конфиг для юнит-тестов (без Nuxt)
└── vitest.config.ts                     # Конфиг для тестов компонентов (Nuxt env)
```
