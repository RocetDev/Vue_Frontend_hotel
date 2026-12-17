<script setup>
// Админ: управление всеми бронями.
// Подтверждение оплаты (PATCH меняет статус на confirmed),
// отмена (DELETE -> статус cancelled), фильтр по статусам.
import { ref, computed, onMounted } from 'vue'
import { api, items, errorMessage } from '../../api/client'
import { useToastStore } from '../../stores/toast'
import { BOOKING_STATUS_LABELS, label, formatPrice } from '../../utils'

const toast = useToastStore()

const bookings = ref([])
const loading = ref(true)
const error = ref('')

// Текущий фильтр: 'all' или ключ статуса ('pending_payment', ...)
const filter = ref('all')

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

// Отфильтрованный список для отображения.
const visible = computed(() => {
  if (filter.value === 'all') return bookings.value
  return bookings.value.filter((b) => b.status === filter.value)
})

// Цвет бейджа в зависимости от статуса брони.
function badgeClass(status) {
  if (status === 'confirmed') return 'badge-green'
  if (status === 'pending_payment') return 'badge-yellow'
  return 'badge-red'
}

// ФИО или логин клиента.
function clientName(b) {
  const u = b.user_detail
  if (!u) return '—'
  return [u.last_name, u.first_name].filter(Boolean).join(' ') || u.username
}

// Подтверждение оплаты: PATCH меняет статус на confirmed.
// (нельзя называть confirm — затенит window.confirm, который нужен в cancel())
async function confirmPayment(booking) {
  try {
    await api(`/bookings/${booking.id}/`, {
      method: 'PATCH',
      body: { status: 'confirmed' },
    })
    toast.success('Оплата подтверждена')
    await load()
  } catch (e) {
    toast.error(errorMessage(e))
  }
}

// Отмена брони: на бэкенде DELETE не удаляет запись, а ставит статус «Отменена».
async function cancel(booking) {
  if (!window.confirm('Отменить эту бронь?')) return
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
    <h1>Брони</h1>
  </div>

  <!-- Фильтр по статусам -->
  <div class="tabs" v-if="!loading && !error">
    <button
      v-for="(text, value) in { all: 'Все', ...BOOKING_STATUS_LABELS }"
      :key="value"
      class="tab"
      :class="{ active: filter === value }"
      @click="filter = value"
    >
      {{ text }}
    </button>
  </div>

  <p v-if="loading" class="state">Загружаем брони...</p>
  <p v-else-if="error" class="state">{{ error }}</p>
  <p v-else-if="visible.length === 0" class="state">
    {{ filter === 'all' ? 'Броней пока нет' : 'В этой категории броней нет' }}
  </p>

  <div v-else class="list">
    <div v-for="b in visible" :key="b.id" class="card booking">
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
        <div class="muted">Клиент: {{ clientName(b) }} ({{ b.user_detail?.username }})</div>
      </div>

      <div class="booking-right">
        <span class="booking-price">{{ formatPrice(b.final_price) }}</span>
        <button
          v-if="b.status === 'pending_payment'"
          class="btn btn-sm"
          @click="confirmPayment(b)"
        >
          Подтвердить оплату
        </button>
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
