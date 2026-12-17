<script setup>
// Админ: управление номерами — список, создание, редактирование, удаление.
// Сама форма вынесена на отдельные страницы /admin/rooms/new и /admin/rooms/:id/edit.
import { ref, onMounted } from 'vue'
import { api, items, errorMessage } from '../../api/client'
import { useToastStore } from '../../stores/toast'
import { ROOM_TYPE_LABELS, ROOM_STATUS_LABELS, label, formatPrice } from '../../utils'

const toast = useToastStore()

const rooms = ref([])
const loading = ref(true)
const error = ref('')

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

// Удаление номера.
async function removeRoom(room) {
  if (!confirm(`Удалить номер в отеле «${room.hotel}»?`)) return
  try {
    await api(`/rooms/${room.id}/`, { method: 'DELETE' })
    toast.success('Номер удалён')
    await load()
  } catch (e) {
    toast.error(errorMessage(e))
  }
}
</script>

<template>
  <div class="page-header">
    <h1>Номера</h1>
    <RouterLink to="/admin/rooms/new" class="btn">+ Создать номер</RouterLink>
  </div>

  <p v-if="loading" class="state">Загружаем номера...</p>
  <p v-else-if="error" class="state">{{ error }}</p>
  <p v-else-if="rooms.length === 0" class="state">Номеров пока нет</p>

  <div v-else class="list">
    <div v-for="room in rooms" :key="room.id" class="card room-row">
      <div>
        <div class="room-name">
          {{ room.hotel }}
          <span
            class="badge"
            :class="room.status === 'available' ? 'badge-green' : 'badge-gray'"
          >
            {{ label(ROOM_STATUS_LABELS, room.status) }}
          </span>
        </div>
        <div class="muted">
          {{ label(ROOM_TYPE_LABELS, room.room_type) }} · {{ room.location }} ·
          кроватей: {{ room.beds_count }}
        </div>
      </div>

      <div class="room-actions">
        <span class="room-price">{{ formatPrice(room.price) }}</span>
        <RouterLink :to="`/rooms/${room.id}`" class="btn btn-outline btn-sm">Открыть</RouterLink>
        <RouterLink :to="`/admin/rooms/${room.id}/edit`" class="btn btn-outline btn-sm">Изменить</RouterLink>
        <button class="btn btn-danger btn-sm" @click="removeRoom(room)">Удалить</button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.room-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
}

.room-name {
  font-weight: 700;
  display: flex;
  align-items: center;
  gap: 10px;
}

.room-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.room-price {
  font-weight: 700;
  margin-right: 8px;
}
</style>
