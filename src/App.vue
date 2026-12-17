<script setup>
// Корневой компонент: шапка + содержимое текущей страницы + уведомления.
import AppNavbar from './components/AppNavbar.vue'
import { useToastStore } from './stores/toast'

const toast = useToastStore()
</script>

<template>
  <AppNavbar />

  <!-- Здесь Vue показывает компонент текущей страницы (маршрута) -->
  <main class="container">
    <RouterView />
  </main>

  <!-- Уведомления об успехе / ошибках -->
  <div class="toasts">
    <div
      v-for="t in toast.items"
      :key="t.id"
      class="toast"
      :class="t.type"
      @click="toast.remove(t.id)"
    >
      {{ t.text }}
    </div>
  </div>
</template>
