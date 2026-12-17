// ============================================================
// Хранилище уведомлений (тостов).
// Любая часть приложения может вызвать success('Текст') или
// error('Текст') — уведомление появится в правом верхнем углу
// и само исчезнет через 4 секунды.
// ============================================================

import { defineStore } from 'pinia'

let nextId = 1

export const useToastStore = defineStore('toast', {
  state: () => ({
    items: [], // активные уведомления
  }),

  actions: {
    show(text, type = 'success') {
      const id = nextId++
      this.items.push({ id, text, type })
      setTimeout(() => this.remove(id), 4000)
    },
    success(text) {
      this.show(text, 'success')
    },
    error(text) {
      this.show(text, 'error')
    },
    remove(id) {
      this.items = this.items.filter((t) => t.id !== id)
    },
  },
})
