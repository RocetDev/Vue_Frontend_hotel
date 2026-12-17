<script setup>
// Страница номера: подробная информация + форма бронирования.
// Бронь создаётся запросом POST /bookings/ с указанием номера и дат —
// цену бэкенд считает сам (цена за ночь × количество ночей).
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { api, errorMessage } from '../api/client'
import { useAuthStore } from '../stores/auth'
import { useToastStore } from '../stores/toast'
import { ROOM_TYPE_LABELS, ROOM_STATUS_LABELS, label, formatPrice } from '../utils'

const route = useRoute() // даёт доступ к :id из адреса
const router = useRouter()
const auth = useAuthStore()
const toast = useToastStore()

const room = ref(null)
const loading = ref(true)
const error = ref('')

async function load() {
  loading.value = true
  try {
    room.value = await api(`/rooms/${route.params.id}/`)
  } catch (e) {
    error.value = errorMessage(e)
  } finally {
    loading.value = false
  }
}
onMounted(load)

// --- Форма бронирования ---

const booking = ref({ check_in: '', check_out: '' })
const bookingError = ref('')
const bookingNow = ref(false)

const nights = computed(() => {
  if (!booking.value.check_in || !booking.value.check_out) return 0
  const diff = new Date(booking.value.check_out) - new Date(booking.value.check_in)
  return Math.max(0, Math.round(diff / 86400000))
})

// Итоговая цена — предварительный расчёт для пользователя (финальную
// считает и проверяет сервер).
const total = computed(() => (room.value ? Number(room.value.price) * nights.value : 0))

async function submitBooking() {
  const { check_in, check_out } = booking.value

  // Проверка корректности дат на клиенте.
  if (!check_in || !check_out) return (bookingError.value = 'Укажите обе даты')
  if (check_out <= check_in) return (bookingError.value = 'Дата выезда должна быть позже даты заезда')

  bookingNow.value = true
  bookingError.value = ''
  try {
    await api('/bookings/', {
      method: 'POST',
      body: {
        room: room.value.id,
        check_in,
        check_out,
      },
    })
    toast.success('Номер забронирован!')
    router.push('/bookings')
  } catch (e) {
    bookingError.value = errorMessage(e)
  } finally {
    bookingNow.value = false
  }
}

</script>

<template>
  <p v-if="loading" class="state">Загружаем номер...</p>
  <p v-else-if="error" class="state">{{ error }}</p>

  <div v-else-if="room">
    <RouterLink to="/rooms" class="muted">← Ко всем номерам</RouterLink>

    <div class="detail">
      <div class="card">
        <div class="detail-head">
          <div>
            <h1>{{ room.hotel }}</h1>
            <p class="muted" style="margin: 4px 0 0">{{ room.location }}</p>
          </div>
          <span
            class="badge"
            :class="room.status === 'available' ? 'badge-green' : 'badge-gray'"
          >
            {{ label(ROOM_STATUS_LABELS, room.status) }}
          </span>
        </div>

        <p style="color: var(--accent); font-weight: 600">
          {{ label(ROOM_TYPE_LABELS, room.room_type) }} ·
          {{ formatPrice(room.price) }} за ночь
        </p>

        <div class="facts">
          <div class="fact"><span class="muted">Кроватей</span><b>{{ room.beds_count }}</b></div>
          <div class="fact"><span class="muted">Оценка отеля</span><b>{{ room.hotel_rating ?? '—' }}</b></div>
          <div class="fact"><span class="muted">Сейф</span><b>{{ room.safebox ? 'есть' : 'нет' }}</b></div>
        </div>

        <p v-if="room.description" class="muted" style="line-height: 1.6">
          {{ room.description }}
        </p>
      </div>

      <!-- Форма бронирования (только для вошедших пользователей) -->
      <div class="card">
        <h2 style="font-size: 17px; margin-top: 0">Бронирование</h2>

        <!-- Гость: предлагаем войти -->
        <p v-if="!auth.isLoggedIn" class="muted" style="margin: 0">
          Чтобы забронировать номер,
          <RouterLink to="/login" style="color: var(--accent)">войдите</RouterLink>
          или
          <RouterLink to="/register" style="color: var(--accent)">зарегистрируйтесь</RouterLink>.
        </p>

        <form v-else class="form" style="max-width: none" @submit.prevent="submitBooking">
          <div class="form-row">
            <div class="field">
              <label>Дата заезда</label>
              <input v-model="booking.check_in" type="date" />
            </div>
            <div class="field">
              <label>Дата выезда</label>
              <input v-model="booking.check_out" type="date" />
            </div>
          </div>

          <p v-if="nights > 0" class="muted" style="margin: 0">
            {{ nights }} ноч. — примерно {{ formatPrice(total) }}
          </p>

          <p v-if="bookingError" class="field-error">{{ bookingError }}</p>

          <button
            class="btn"
            style="width: 100%"
            :disabled="bookingNow || room.status !== 'available'"
          >
            {{ room.status === 'available' ? (bookingNow ? 'Бронируем...' : 'Забронировать') : 'Номер недоступен' }}
          </button>
        </form>
      </div>
    </div>
  </div>
</template>

<style scoped>
.detail {
  display: grid;
  grid-template-columns: 1.4fr 1fr;
  gap: 16px;
  margin-top: 12px;
}

@media (max-width: 720px) {
  .detail {
    grid-template-columns: 1fr;
  }
}

.detail-head {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 12px;
}

.detail-head h1 {
  font-size: 22px;
  margin: 0;
}

.facts {
  display: flex;
  gap: 24px;
  margin: 16px 0;
}

.fact {
  display: flex;
  flex-direction: column;
  gap: 2px;
  font-size: 14px;
}
</style>
