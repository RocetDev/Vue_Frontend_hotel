<script setup>
// Шапка сайта: логотип, навигация и блок пользователя.
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import { useToastStore } from '../stores/toast'

const router = useRouter()
const auth = useAuthStore()
const toast = useToastStore()

// Выход из системы: стираем токены и возвращаемся на страницу входа.
function logout() {
  auth.logout()
  toast.success('Вы вышли из системы')
  router.push('/login')
}
</script>

<template>
  <header class="navbar">
    <div class="navbar-inner container">
      <RouterLink to="/rooms" class="logo">Топ-Отель</RouterLink>

      <nav>
        <RouterLink to="/rooms">Номера</RouterLink>
        <RouterLink to="/bookings">Мои брони</RouterLink>
        <RouterLink v-if="auth.isAdmin" to="/admin" class="admin-link">Админ-панель</RouterLink>
        <RouterLink to="/profile">Профиль</RouterLink>
      </nav>

      <div class="navbar-user" v-if="auth.isLoggedIn">
        <span class="username">
          {{ [auth.user?.first_name, auth.user?.last_name].filter(Boolean).join(' ') || auth.user?.username }}
        </span>
        <button class="btn btn-outline btn-sm" @click="logout">Выйти</button>
      </div>
    </div>
  </header>
</template>
