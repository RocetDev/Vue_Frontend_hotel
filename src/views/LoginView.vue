<script setup>
// Страница входа: отправляем логин и пароль на /auth/token/,
// сохраняем полученные JWT-токены и попадаем в приложение.
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import { useToastStore } from '../stores/toast'
import { errorMessage } from '../api/client'

const router = useRouter()
const auth = useAuthStore()
const toast = useToastStore()

const username = ref('')
const password = ref('')
const error = ref('')
const loading = ref(false)

async function submit() {
  // Простая проверка на клиенте: поля не пустые.
  if (!username.value.trim() || !password.value) {
    error.value = 'Заполните логин и пароль'
    return
  }

  loading.value = true
  error.value = ''
  try {
    await auth.login(username.value.trim(), password.value)
    toast.success('Добро пожаловать!')
    router.push('/rooms')
  } catch (e) {
    // API вернул ошибку (неверные данные, сервер недоступен и т.д.)
    error.value = errorMessage(e)
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="card" style="max-width: 440px; margin: 48px auto 0">
    <h1 style="font-size: 20px; margin-top: 0">Вход</h1>

    <form class="form" @submit.prevent="submit">
      <div class="field">
        <label>Логин</label>
        <input v-model="username" placeholder="например, ivan" />
      </div>

      <div class="field">
        <label>Пароль</label>
        <input v-model="password" type="password" placeholder="••••••••" />
      </div>

      <p v-if="error" class="field-error">{{ error }}</p>

      <button class="btn" :disabled="loading">
        {{ loading ? 'Входим...' : 'Войти' }}
      </button>

      <p class="muted" style="text-align: center; margin: 0">
        Нет аккаунта?
        <RouterLink to="/register" style="color: var(--accent)">Зарегистрируйтесь</RouterLink>
      </p>
    </form>
  </div>
</template>
