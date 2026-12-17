<script setup>
// Страница регистрации: создаём аккаунт через /auth/register/,
// затем сразу входим (получаем токены) и попадаем в приложение.
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import { useToastStore } from '../stores/toast'
import { api, errorMessage } from '../api/client'

const router = useRouter()
const auth = useAuthStore()
const toast = useToastStore()

const form = ref({
  username: '',
  password: '',
  first_name: '',
  last_name: '',
  age: '',
})

const error = ref('')
const loading = ref(false)

async function submit() {
  // Проверка данных на клиенте — чтобы не гонять заведомо неверные формы на сервер.
  if (!form.value.username.trim()) return (error.value = 'Укажите логин')
  if (form.value.password.length < 8) return (error.value = 'Пароль должен быть не короче 8 символов')
  if (!form.value.first_name.trim()) return (error.value = 'Укажите имя')
  if (!form.value.last_name.trim()) return (error.value = 'Укажите фамилию')

  loading.value = true
  error.value = ''
  try {
    // 1. Регистрация
    await api('/auth/register/', {
      method: 'POST',
      body: {
        username: form.value.username.trim(),
        password: form.value.password,
        first_name: form.value.first_name.trim(),
        last_name: form.value.last_name.trim(),
        age: form.value.age ? Number(form.value.age) : null,
      },
    })
    // 2. Сразу входим под новым аккаунтом
    await auth.login(form.value.username.trim(), form.value.password)
    toast.success('Аккаунт создан. Добро пожаловать!')
    router.push('/rooms')
  } catch (e) {
    error.value = errorMessage(e)
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="card" style="max-width: 440px; margin: 48px auto 0">
    <h1 style="font-size: 20px; margin-top: 0">Регистрация</h1>

    <form class="form" @submit.prevent="submit">
      <div class="form-row">
        <div class="field">
          <label>Имя</label>
          <input v-model="form.first_name" />
        </div>
        <div class="field">
          <label>Фамилия</label>
          <input v-model="form.last_name" />
        </div>
      </div>

      <div class="field">
        <label>Логин</label>
        <input v-model="form.username" />
      </div>

      <div class="form-row">
        <div class="field">
          <label>Пароль (мин. 8 символов)</label>
          <input v-model="form.password" type="password" />
        </div>
        <div class="field">
          <label>Возраст</label>
          <input v-model="form.age" type="number" min="1" max="120" />
        </div>
      </div>

      <p v-if="error" class="field-error">{{ error }}</p>

      <button class="btn" :disabled="loading">
        {{ loading ? 'Создаём аккаунт...' : 'Зарегистрироваться' }}
      </button>

      <p class="muted" style="text-align: center; margin: 0">
        Уже есть аккаунт?
        <RouterLink to="/login" style="color: var(--accent)">Войдите</RouterLink>
      </p>
    </form>
  </div>
</template>
