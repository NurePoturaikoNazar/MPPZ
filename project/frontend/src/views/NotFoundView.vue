<template>
  <div class="flex flex-col items-center justify-center min-h-[60vh] text-center py-24">
    <div class="text-8xl font-extrabold text-primary-200 mb-4">404</div>
    <h1 class="text-2xl font-bold text-text-heading mb-2">Сторінку не знайдено</h1>
    <p class="text-text-muted mb-8">Схоже, така сторінка не існує або була видалена.</p>
    <RouterLink to="/" class="btn btn-primary">
      <Home :size="16" /> Повернутися на головну
    </RouterLink>
  </div>
</template>

<script setup>
import { Home } from 'lucide-vue-next'
</script>
