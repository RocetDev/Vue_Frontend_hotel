// ============================================================
// Небольшие общие функции: перевод статусов на русский и формат цен.
// ============================================================

// Типы номеров (значения совпадают с choices.py на бэкенде)
export const ROOM_TYPE_LABELS = {
  Classic: 'Классический',
  Elite: 'Элитный',
  VIP: 'VIP',
}

// Статусы номеров
export const ROOM_STATUS_LABELS = {
  available: 'Доступен',
  unavailable: 'Недоступен',
}

// Статусы броней
export const BOOKING_STATUS_LABELS = {
  pending_payment: 'Ожидает оплаты',
  confirmed: 'Подтверждена',
  cancelled: 'Отменена',
}

// Универсальный помощник: если значение неизвестно — показываем его как есть.
export function label(map, value) {
  return map[value] ?? value
}

// Красивый формат цены: 12500.00 -> "12 500 ₽"
export function formatPrice(value) {
  return `${Number(value).toLocaleString('ru-RU')} ₽`
}
