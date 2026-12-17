<script setup>
// Профиль пользователя: данные берём из /auth/me/.
// Пользователь может отредактировать свои ФИО, возраст и «о себе» (PATCH /auth/me/).
import { ref, onMounted } from 'vue'
import { api, errorMessage } from '../api/client'
import { useAuthStore } from '../stores/auth'
import { useToastStore } from '../stores/toast'

const auth = useAuthStore()
const toast = useToastStore()

const form = ref({
  first_name: '',
  last_name: '',
  middle_name: '',
  age: '',
  bio: '',
})

const errors = ref({})
const loading = ref(true)

onMounted(async () => {
  try {
    // Обновляем данные и в хранилище тоже.
    auth.user = await api('/auth/me/')
    const u = auth.user
    form.value = {
      first_name: u.first_name ?? '',
      last_name: u.last_name ?? '',
      middle_name: u.middle_name ?? '',
      age: u.age ?? '',
      bio: u.bio ?? '',
    }
  } catch (e) {
    toast.error(errorMessage(e))
  } finally {
    loading.value = false
  }
})

async function submit() {
  errors.value = {}
  loading.value = true
  try {
    await api('/auth/me/', {
      method: 'PATCH',
      body: {
        first_name: form.value.first_name,
        last_name: form.value.last_name,
        middle_name: form.value.middle_name,
        age: form.value.age ? Number(form.value.age) : null,
        bio: form.value.bio,
      },
    })
    auth.user = await api('/auth/me/') // обновляем данные в шапке
    toast.success('Профиль сохранён')
  } catch (e) {
    errors.value = { _: errorMessage(e) }
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="page-header">
    <h1>Профиль</h1>
  </div>

  <p v-if="loading" class="state">Загружаем профиль...</p>

  <div v-else class="card" style="max-width: 560px">
    <p class="muted" style="margin-top: 0">
      Логин: <b>{{ auth.user?.username }}</b>
      <span v-if="auth.isAdmin" class="badge badge-green" style="margin-left: 8px">администратор</span>
    </p>

    <form class="form" style="max-width: none" @submit.prevent="submit">
      <div class="form-row">
        <div class="field">
          <label>Имя</label>
          <input v-model="form.first_name" />
        </div>
        <div class="field">
          <label>Фамилия</label>
          <input v-model="form.last_name" />
        </div>
        <div class="field">
          <label>Отчество</label>
          <input v-model="form.middle_name" />
        </div>
      </div>

      <div class="form-row">
        <div class="field">
          <label>Возраст</label>
          <input v-model="form.age" type="number" min="1" max="120" />
        </div>
      </div>

      <div class="field">
        <label>О себе</label>
        <textarea v-model="form.bio" rows="3"></textarea>
      </div>

      <p v-if="errors._" class="field-error">{{ errors._ }}</p>

      <button class="btn" :disabled="loading">
        {{ loading ? 'Сохраняем...' : 'Сохранить' }}
      </button>
    </form>
  </div>
</template>
