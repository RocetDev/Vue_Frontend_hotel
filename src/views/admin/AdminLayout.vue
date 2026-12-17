<script setup>
// Каркас админ-панели: левое меню + содержимое выбранного раздела.
// Дочерние страницы (брони, пользователи, номера) рисуются в <RouterView />.
</script>

<template>
  <div class="admin-layout container">
    <aside class="admin-side">
      <div class="admin-title">Админ-панель</div>
      <nav>
        <RouterLink to="/admin/bookings">Брони</RouterLink>
        <RouterLink to="/admin/users">Пользователи</RouterLink>
        <RouterLink to="/admin/rooms">Номера</RouterLink>
      </nav>
    </aside>

    <div class="admin-content">
      <RouterView />
    </div>
  </div>
</template>
