<script setup>
// Список номеров: GET /rooms/ и отображение карточками.
// Управление номерами (создание/редактирование/удаление) — в админ-панели /admin/rooms.
import { ref, computed, onMounted } from 'vue'
import { api, items, errorMessage } from '../api/client'
import { ROOM_TYPE_LABELS, ROOM_STATUS_LABELS, label, formatPrice } from '../utils'

const rooms = ref([])
const loading = ref(true)
const error = ref('')
const search = ref('')

// Загружаем номера при открытии страницы.
async function load() {
  loading.value = true
  error.value = ''
  try {
    rooms.value = items(await api('/rooms/'))
  } catch (e) {
    error.value = errorMessage(e)
  } finally {
    loading.value = false
  }
}
onMounted(load)

// Простой поиск по названию отеля и городу (фильтруем уже загруженный список).
const filtered = computed(() => {
  const q = search.value.trim().toLowerCase()
  if (!q) return rooms.value
  return rooms.value.filter(
    (r) => r.hotel.toLowerCase().includes(q) || r.location.toLowerCase().includes(q),
  )
})

// Удаление номера — перенесено в админ-панель.
</script>

<template>
  <div class="page-header">
    <h1>Номера</h1>
  </div>

  <div class="field" style="max-width: 320px; margin-bottom: 20px">
    <input v-model="search" placeholder="Поиск по отелю или городу..." />
  </div>

  <!-- Состояния: загрузка / ошибка / пусто / список -->
  <p v-if="loading" class="state">Загружаем номера...</p>
  <p v-else-if="error" class="state">{{ error }}</p>
  <p v-else-if="filtered.length === 0" class="state">Номера не найдены</p>

  <div v-else class="grid">
    <div v-for="room in filtered" :key="room.id" class="card room-card">
      <div class="room-top">
        <div>
          <div class="room-hotel">{{ room.hotel }}</div>
          <div class="muted">{{ room.location }}</div>
        </div>
        <span
          class="badge"
          :class="room.status === 'available' ? 'badge-green' : 'badge-gray'"
        >
          {{ label(ROOM_STATUS_LABELS, room.status) }}
        </span>
      </div>

      <div class="room-type">{{ label(ROOM_TYPE_LABELS, room.room_type) }}</div>

      <div class="room-meta">
        <span>Кроватей: {{ room.beds_count }}</span>
        <span v-if="room.hotel_rating != null">Рейтинг: {{ room.hotel_rating }}</span>
        <span v-if="room.safebox">Сейф: есть</span>
      </div>

      <div class="room-bottom">
        <span class="room-price">{{ formatPrice(room.price) }} <span class="muted">/ ночь</span></span>
        <RouterLink :to="`/rooms/${room.id}`" class="btn btn-sm">Подробнее</RouterLink>
      </div>
    </div>
  </div>
</template>

<style scoped>
.room-top {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 8px;
}

.room-hotel {
  font-weight: 700;
  font-size: 16px;
}

.room-type {
  margin-top: 10px;
  color: var(--accent);
  font-weight: 600;
  font-size: 14px;
}

.room-meta {
  display: flex;
  gap: 14px;
  margin-top: 8px;
  color: var(--muted);
  font-size: 13px;
}

.room-bottom {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 16px;
  padding-top: 14px;
  border-top: 1px solid var(--border);
}

.room-price {
  font-weight: 700;
  font-size: 17px;
}
</style>
