<script setup>
// Мои брони: обычный пользователь видит только свои брони и может их отменить.
// Админская работа с бронями живёт в разделе /admin/bookings.
import { ref, onMounted } from 'vue'
import { api, items, errorMessage } from '../api/client'
import { useToastStore } from '../stores/toast'
import { BOOKING_STATUS_LABELS, label, formatPrice } from '../utils'

const toast = useToastStore()

const bookings = ref([])
const loading = ref(true)
const error = ref('')

async function load() {
  loading.value = true
  error.value = ''
  try {
    bookings.value = items(await api('/bookings/'))
  } catch (e) {
    error.value = errorMessage(e)
  } finally {
    loading.value = false
  }
}
onMounted(load)

// Цвет бейджа в зависимости от статуса брони.
function badgeClass(status) {
  if (status === 'confirmed') return 'badge-green'
  if (status === 'pending_payment') return 'badge-yellow'
  return 'badge-red'
}

// Отмена брони: на бэкенде DELETE не удаляет запись, а ставит статус «Отменена».
async function cancel(booking) {
  if (!confirm('Отменить эту бронь?')) return
  try {
    await api(`/bookings/${booking.id}/`, { method: 'DELETE' })
    toast.success('Бронь отменена')
    await load()
  } catch (e) {
    toast.error(errorMessage(e))
  }
}
</script>

<template>
  <div class="page-header">
    <h1>Мои брони</h1>
    <RouterLink to="/rooms" class="btn">+ Забронировать номер</RouterLink>
  </div>

  <p v-if="loading" class="state">Загружаем брони...</p>
  <p v-else-if="error" class="state">{{ error }}</p>
  <p v-else-if="bookings.length === 0" class="state">
    Броней пока нет. Выберите номер и забронируйте его!
  </p>

  <div v-else class="list">
    <div v-for="b in bookings" :key="b.id" class="card booking">
      <div>
        <div class="booking-hotel">
          {{ b.room_detail?.hotel || '—' }}
          <span class="badge" :class="badgeClass(b.status)">
            {{ label(BOOKING_STATUS_LABELS, b.status) }}
          </span>
        </div>
        <div class="muted">
          {{ b.room_detail?.location }} · {{ b.check_in }} → {{ b.check_out }} · {{ b.nights }} ноч.
        </div>
      </div>

      <div class="booking-right">
        <span class="booking-price">{{ formatPrice(b.final_price) }}</span>
        <button
          v-if="b.status !== 'cancelled'"
          class="btn btn-danger btn-sm"
          @click="cancel(b)"
        >
          Отменить
        </button>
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

.booking {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
}

.booking-hotel {
  font-weight: 700;
  display: flex;
  align-items: center;
  gap: 10px;
}

.booking-right {
  display: flex;
  align-items: center;
  gap: 14px;
}

.booking-price {
  font-weight: 700;
}
</style>
