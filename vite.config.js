import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// https://vite.dev/config/
export default defineConfig({
  plugins: [vue()],

  server: {
    // Прокси: все запросы на /api/... Vite незаметно пересылает
    // на бэкенд Django. Благодаря этому браузер не блокирует
    // запросы из-за CORS (разные порты = разные сайты для браузера).
    // Порт 8081 — как в docker-compose (см. docker-compose.dockerfiles.yaml).
    proxy: {
      '/api': process.env.BACKEND_URL || 'http://localhost:8081',
    },
  },
})
