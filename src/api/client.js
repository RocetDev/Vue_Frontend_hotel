// ============================================================
// Обёртка над fetch — единая точка для всех запросов к API.
// Что она делает:
//   1. Подставляет адрес бэкенда (через прокси Vite это /api).
//   2. Добавляет JWT-токен в заголовок Authorization.
//   3. Если токен истёк (401) — пробует обновить его и
//      повторить запрос один раз.
//   4. Превращает ошибки API в удобные сообщения на русском.
// ============================================================

const BASE_URL = '/api'

// --- Хранение токенов в localStorage (переживают перезагрузку страницы) ---

export function getAccessToken() {
  return localStorage.getItem('access_token')
}

export function getRefreshToken() {
  return localStorage.getItem('refresh_token')
}

export function setTokens(access, refresh) {
  localStorage.setItem('access_token', access)
  if (refresh) localStorage.setItem('refresh_token', refresh)
}

export function clearTokens() {
  localStorage.removeItem('access_token')
  localStorage.removeItem('refresh_token')
}

// --- Главный метод: api('/rooms/', { method: 'POST', body: {...} }) ---

export async function api(path, { method = 'GET', body } = {}) {
  const headers = {}
  if (body) headers['Content-Type'] = 'application/json'

  const token = getAccessToken()
  if (token) headers['Authorization'] = `Bearer ${token}`

  let response = await fetch(BASE_URL + path, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  })

  // Токен истёк — пытаемся обновить и повторить запрос.
  if (response.status === 401 && getRefreshToken()) {
    const ok = await refreshTokens()
    if (ok) {
      headers['Authorization'] = `Bearer ${getAccessToken()}`
      response = await fetch(BASE_URL + path, {
        method,
        headers,
        body: body ? JSON.stringify(body) : undefined,
      })
    } else {
      // Обновить не удалось — токены больше не действительны.
      clearTokens()
    }
  }

  // Читаем ответ. Если он пустой (например после DELETE) — считаем его null.
  const data = await response.json().catch(() => null)

  if (!response.ok) {
    const error = new Error('Ошибка запроса к API')
    error.status = response.status
    error.data = data // детали ошибки от Django (по полям формы)
    throw error
  }

  return data
}

// Обновление access-токена по refresh-токену.
async function refreshTokens() {
  try {
    const response = await fetch(BASE_URL + '/auth/token/refresh/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refresh: getRefreshToken() }),
    })
    if (!response.ok) return false
    const data = await response.json()
    setTokens(data.access, data.refresh) // refresh может тоже обновиться
    return true
  } catch {
    return false
  }
}

// --- Вспомогательные функции ---

// Списки с бэкенда приходят в виде { count, results: [...] } (пагинация).
// Эта функция достаёт из ответа просто массив объектов.
export function items(data) {
  return data?.results ?? data ?? []
}

// Русские названия полей — чтобы сообщения об ошибках были понятны.
const FIELD_NAMES = {
  username: 'Логин',
  password: 'Пароль',
  first_name: 'Имя',
  last_name: 'Фамилия',
  middle_name: 'Отчество',
  age: 'Возраст',
  bio: 'О себе',
  price: 'Цена',
  room_type: 'Тип номера',
  location: 'Локация',
  hotel: 'Отель',
  hotel_rating: 'Оценка отеля',
  beds_count: 'Количество кроватей',
  safebox: 'Сейф',
  status: 'Статус',
  description: 'Описание',
  check_in: 'Дата заезда',
  check_out: 'Дата выезда',
  room: 'Номер',
  non_field_errors: 'Ошибка',
  detail: 'Ошибка',
}

// Превращает ответ с ошибкой от API в одну понятную строку.
// DRF присылает ошибки в виде { поле: ['текст ошибки'] }.
export function errorMessage(error) {
  const data = error?.data
  if (!data) return error?.message || 'Неизвестная ошибка'

  const parts = []
  for (const [field, messages] of Object.entries(data)) {
    const text = Array.isArray(messages) ? messages.join('; ') : String(messages)
    parts.push(`${FIELD_NAMES[field] || field}: ${text}`)
  }
  return parts.join('. ') || 'Неизвестная ошибка'
}
