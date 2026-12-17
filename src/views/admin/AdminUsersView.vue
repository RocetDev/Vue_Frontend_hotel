<script setup>
// Админ: управление пользователями.
// Список из /users/ (админ видит всех), редактирование через PATCH /users/{id}/.
// Удаление пользователей намеренно не делаем — случайный клик в демо опасен.
import { ref, onMounted } from 'vue'
import { api, items, errorMessage } from '../../api/client'
import { useToastStore } from '../../stores/toast'

const toast = useToastStore()

const users = ref([])
const loading = ref(true)
const error = ref('')

// id пользователя, карточка которого сейчас в режиме редактирования
const editingId = ref(null)
// копия данных редактируемого пользователя
const draft = ref({})
const saving = ref(false)

async function load() {
  loading.value = true
  error.value = ''
  try {
    users.value = items(await api('/users/'))
  } catch (e) {
    error.value = errorMessage(e)
  } finally {
    loading.value = false
  }
}
onMounted(load)

// Полное имя для карточки.
function fullName(u) {
  return [u.last_name, u.first_name, u.middle_name].filter(Boolean).join(' ') || u.username
}

// Включаем редактирование: копируем данные пользователя в черновик.
function startEdit(u) {
  editingId.value = u.id
  draft.value = {
    first_name: u.first_name ?? '',
    last_name: u.last_name ?? '',
    middle_name: u.middle_name ?? '',
    age: u.age ?? '',
    password: '', // пусто = пароль не меняем
  }
}

function cancelEdit() {
  editingId.value = null
  draft.value = {}
}

async function save(u) {
  const age = draft.value.age
  if (age && (Number(age) < 1 || Number(age) > 120)) {
    toast.error('Возраст должен быть от 1 до 120')
    return
  }
  if (draft.value.password && draft.value.password.length < 8) {
    toast.error('Пароль должен быть не короче 8 символов')
    return
  }

  saving.value = true
  try {
    // Собираем тело запроса: пароль отправляем, только если он задан.
    const body = {
      first_name: draft.value.first_name,
      last_name: draft.value.last_name,
      middle_name: draft.value.middle_name,
      age: age ? Number(age) : null,
    }
    if (draft.value.password) body.password = draft.value.password

    await api(`/users/${u.id}/`, { method: 'PATCH', body })
    toast.success(`Данные ${u.username} сохранены`)
    cancelEdit()
    await load()
  } catch (e) {
    toast.error(errorMessage(e))
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <div class="page-header">
    <h1>Пользователи</h1>
  </div>

  <p v-if="loading" class="state">Загружаем пользователей...</p>
  <p v-else-if="error" class="state">{{ error }}</p>
  <p v-else-if="users.length === 0" class="state">Пользователей нет</p>

  <div v-else class="list">
    <div v-for="u in users" :key="u.id" class="card user">
      <!-- Режим просмотра -->
      <template v-if="editingId !== u.id">
        <div>
          <div class="user-name">{{ fullName(u) }}</div>
          <div class="muted">
            Логин: {{ u.username }}
            <span v-if="u.age"> · {{ u.age }} лет</span>
          </div>
          <div v-if="u.bio" class="muted">{{ u.bio }}</div>
        </div>
        <button class="btn btn-outline btn-sm" @click="startEdit(u)">Изменить</button>
      </template>

      <!-- Режим редактирования -->
      <form v-else class="edit-form" @submit.prevent="save(u)">
        <div class="form-row">
          <div class="field">
            <label>Фамилия</label>
            <input v-model="draft.last_name" />
          </div>
          <div class="field">
            <label>Имя</label>
            <input v-model="draft.first_name" />
          </div>
          <div class="field">
            <label>Отчество</label>
            <input v-model="draft.middle_name" />
          </div>
        </div>
        <div class="form-row">
          <div class="field">
            <label>Возраст</label>
            <input v-model="draft.age" type="number" min="1" max="120" />
          </div>
          <div class="field">
            <label>Новый пароль (необязательно)</label>
            <input v-model="draft.password" type="password" placeholder="оставьте пустым" />
          </div>
        </div>
        <div style="display: flex; gap: 8px">
          <button class="btn btn-sm" :disabled="saving">
            {{ saving ? 'Сохраняем...' : 'Сохранить' }}
          </button>
          <button type="button" class="btn btn-outline btn-sm" @click="cancelEdit">Отмена</button>
        </div>
      </form>
    </div>
  </div>
</template>

<style scoped>
.list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.user {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
}

.user-name {
  font-weight: 700;
}

.edit-form {
  width: 100%;
}
</style>
