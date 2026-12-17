<script setup>
// Форма создания и редактирования номера (только для админа).
// Одна страница на оба случая: если в адресе есть :id — редактируем
// существующий номер (PUT/PATCH), если нет — создаём новый (POST).
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { api, errorMessage } from '../api/client'
import { useToastStore } from '../stores/toast'
import { ROOM_TYPE_LABELS, ROOM_STATUS_LABELS } from '../utils'

const route = useRoute()
const router = useRouter()
const toast = useToastStore()

// Редактирование, если в адресе есть id: /rooms/5/edit
const editingId = route.params.id

const form = ref({
  hotel: '',
  location: '',
  room_type: 'Classic',
  price: '',
  hotel_rating: '',
  beds_count: 1,
  safebox: false,
  status: 'available',
  description: '',
})

const errors = ref({}) // ошибки по конкретным полям (от клиента и от API)
const loading = ref(false)

// При редактировании подтягиваем текущие данные номера.
onMounted(async () => {
  if (!editingId) return
  try {
    const room = await api(`/rooms/${editingId}/`)
    form.value = {
      hotel: room.hotel,
      location: room.location,
      room_type: room.room_type,
      price: room.price,
      hotel_rating: room.hotel_rating ?? '',
      beds_count: room.beds_count,
      safebox: room.safebox,
      status: room.status,
      description: room.description ?? '',
    }
  } catch (e) {
    toast.error(errorMessage(e))
    router.push('/admin/rooms')
  }
})

// Проверка полей на клиенте. Возвращает объект { поле: текст ошибки }.
function validate() {
  const e = {}
  if (!form.value.hotel.trim()) e.hotel = 'Укажите отель'
  if (!form.value.location.trim()) e.location = 'Укажите локацию'
  if (!form.value.price || Number(form.value.price) <= 0) e.price = 'Цена должна быть больше нуля'
  if (!form.value.beds_count || Number(form.value.beds_count) < 1) e.beds_count = 'Минимум одна кровать'
  return e
}

async function submit() {
  errors.value = validate()
  if (Object.keys(errors.value).length > 0) return

  loading.value = true
  try {
    const body = {
      ...form.value,
      price: Number(form.value.price),
      hotel_rating: form.value.hotel_rating === '' ? null : Number(form.value.hotel_rating),
      beds_count: Number(form.value.beds_count),
    }

    if (editingId) {
      await api(`/rooms/${editingId}/`, { method: 'PUT', body })
      toast.success('Номер сохранён')
    } else {
      await api('/rooms/', { method: 'POST', body })
      toast.success('Номер создан')
    }
    router.push('/admin/rooms')
  } catch (e) {
    // API может прислать ошибки по конкретным полям — покажем их у полей.
    if (e.data && typeof e.data === 'object') {
      errors.value = e.data
    } else {
      errors.value = { _: errorMessage(e) }
    }
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="page-header">
    <h1>{{ editingId ? 'Редактирование номера' : 'Новый номер' }}</h1>
  </div>

  <div class="card" style="max-width: 560px">
    <form class="form" style="max-width: none" @submit.prevent="submit">
      <div class="form-row">
        <div class="field">
          <label>Отель</label>
          <input v-model="form.hotel" />
          <p v-if="errors.hotel" class="field-error">{{ errors.hotel }}</p>
        </div>
        <div class="field">
          <label>Локация (город)</label>
          <input v-model="form.location" />
          <p v-if="errors.location" class="field-error">{{ errors.location }}</p>
        </div>
      </div>

      <div class="form-row">
        <div class="field">
          <label>Тип номера</label>
          <select v-model="form.room_type">
            <option v-for="(text, value) in ROOM_TYPE_LABELS" :key="value" :value="value">
              {{ text }}
            </option>
          </select>
        </div>
        <div class="field">
          <label>Статус</label>
          <select v-model="form.status">
            <option v-for="(text, value) in ROOM_STATUS_LABELS" :key="value" :value="value">
              {{ text }}
            </option>
          </select>
        </div>
      </div>

      <div class="form-row">
        <div class="field">
          <label>Цена за ночь, ₽</label>
          <input v-model="form.price" type="number" min="0" step="0.01" />
          <p v-if="errors.price" class="field-error">{{ errors.price }}</p>
        </div>
        <div class="field">
          <label>Кроватей</label>
          <input v-model="form.beds_count" type="number" min="1" />
          <p v-if="errors.beds_count" class="field-error">{{ errors.beds_count }}</p>
        </div>
        <div class="field">
          <label>Оценка отеля (0–5)</label>
          <input v-model="form.hotel_rating" type="number" min="0" max="5" />
          <p v-if="errors.hotel_rating" class="field-error">{{ errors.hotel_rating }}</p>
        </div>
      </div>

      <label class="checkbox">
        <input v-model="form.safebox" type="checkbox" />
        В номере есть сейф
      </label>

      <div class="field">
        <label>Описание (необязательно)</label>
        <textarea v-model="form.description" rows="3"></textarea>
        <p v-if="errors.description" class="field-error">{{ errors.description }}</p>
      </div>

      <p v-if="errors._" class="field-error">{{ errors._ }}</p>

      <div style="display: flex; gap: 10px">
        <button class="btn" :disabled="loading">
          {{ loading ? 'Сохраняем...' : 'Сохранить' }}
        </button>
        <RouterLink to="/admin/rooms" class="btn btn-outline">Отмена</RouterLink>
      </div>
    </form>
  </div>
</template>
