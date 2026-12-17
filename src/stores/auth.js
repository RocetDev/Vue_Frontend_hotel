// ============================================================
// Хранилище авторизации (Pinia).
// Держит информацию о текущем пользователе и умеет входить/выходить.
// ============================================================

import { defineStore } from 'pinia'
import { api, setTokens, clearTokens, getAccessToken } from '../api/client'

export const useAuthStore = defineStore('auth', {
  state: () => ({
    // Данные пользователя с сервера (логин, имя, is_staff и т.д.)
    user: null,
    // Есть ли токен (проверяем при загрузке приложения)
    hasToken: !!getAccessToken(),
  }),

  getters: {
    isLoggedIn: (state) => state.hasToken,
    // Админ может создавать/редактировать/удалять номера
    isAdmin: (state) => !!state.user?.is_staff,
  },

  actions: {
    // Вызывается один раз при загрузке приложения (см. main.js).
    // Если токен сохранён — спрашиваем у API, кто мы такие.
    async init() {
      if (!this.hasToken) return
      try {
        this.user = await api('/auth/me/')
      } catch {
        // Токен недействителен — выходим.
        this.logout(false)
      }
    },

    // Вход: отправляем логин/пароль, получаем JWT-токены.
    async login(username, password) {
      const data = await api('/auth/token/', {
        method: 'POST',
        body: { username, password },
      })
      setTokens(data.access, data.refresh)
      this.hasToken = true
      this.user = await api('/auth/me/')
    },

    // Выход: стираем токены и данные пользователя.
    // silent = true, когда это технический выход (истёк токен), без уведомлений.
    logout(silent = true) {
      clearTokens()
      this.hasToken = false
      this.user = null
      return silent
    },
  },
})
