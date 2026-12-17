// ============================================================
// Маршруты приложения (vue-router).
//
// Защита страниц:
//   - страницы без meta.guest требуют авторизации;
//     неавторизованного пользователя отправляем на /login;
//   - секция /admin (и её вложенные страницы) доступна
//     только администратору, остальные уходят на /rooms.
// ============================================================

import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '../stores/auth'

import LoginView from '../views/LoginView.vue'
import RegisterView from '../views/RegisterView.vue'
import RoomsView from '../views/RoomsView.vue'
import RoomDetailView from '../views/RoomDetailView.vue'
import RoomFormView from '../views/RoomFormView.vue'
import BookingsView from '../views/BookingsView.vue'
import ProfileView from '../views/ProfileView.vue'

import AdminLayout from '../views/admin/AdminLayout.vue'
import AdminBookingsView from '../views/admin/AdminBookingsView.vue'
import AdminUsersView from '../views/admin/AdminUsersView.vue'
import AdminRoomsView from '../views/admin/AdminRoomsView.vue'

const routes = [
  { path: '/', redirect: '/rooms' },

  // Открытые страницы (доступны без входа)
  { path: '/login', component: LoginView, meta: { guest: true } },
  { path: '/register', component: RegisterView, meta: { guest: true } },

  // Публичные страницы: просмотр номеров доступен и без входа
  { path: '/rooms', component: RoomsView, meta: { public: true } },
  { path: '/rooms/:id', component: RoomDetailView, meta: { public: true } },

  // Защищённые страницы
  { path: '/bookings', component: BookingsView },
  { path: '/profile', component: ProfileView },

  // Админ-панель: вложенные страницы рисуются внутри AdminLayout
  {
    path: '/admin',
    component: AdminLayout,
    meta: { admin: true },
    children: [
      { path: '', redirect: '/admin/bookings' },
      { path: 'bookings', component: AdminBookingsView },
      { path: 'users', component: AdminUsersView },
      { path: 'rooms', component: AdminRoomsView },
      { path: 'rooms/new', component: RoomFormView },
      { path: 'rooms/:id/edit', component: RoomFormView },
    ],
  },

  // Неизвестный адрес — отправляем на список номеров
  { path: '/:pathMatch(.*)*', redirect: '/rooms' },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

// Проверка прав перед каждым переходом на страницу.
router.beforeEach((to) => {
  const auth = useAuthStore()

  // Не авторизован, а страница не публичная и не «гостевая» → на вход.
  if (!auth.isLoggedIn && !to.meta.guest && !to.meta.public) {
    return { path: '/login' }
  }

  // Уже авторизован, но зашёл на /login или /register → в приложение.
  if (auth.isLoggedIn && to.meta.guest) {
    return { path: '/rooms' }
  }

  // Админ-раздел, а мы не админ → на список номеров.
  if (to.meta.admin && !auth.isAdmin) {
    return { path: '/rooms' }
  }

  // Во всех остальных случаях пропускаем.
  return true
})

export default router
