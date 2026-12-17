// ============================================================
// Точка входа приложения.
// Здесь создаётся Vue-приложение и подключаются все его части:
// хранилище (Pinia), маршруты (Router) и глобальные стили.
// ============================================================

import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import router from './router'
import './style.css'

const app = createApp(App)
const pinia = createPinia()

app.use(pinia)
app.use(router)

// Загружаем хранилище (если пользователь уже был залогинен —
// подтягиваем его данные с сервера) и только потом показываем сайт.
import { useAuthStore } from './stores/auth'
useAuthStore()
  .init()
  .finally(() => app.mount('#app'))
