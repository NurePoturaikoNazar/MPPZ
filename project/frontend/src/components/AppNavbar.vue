<template>
  <header class="sticky top-0 z-50 bg-white/80 backdrop-blur-lg border-b border-surface-200">
    <nav class="page-container flex items-center justify-between h-16">
      <!-- Logo -->
      <RouterLink to="/" class="flex items-center gap-2 group">
        <div class="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center shadow-sm group-hover:shadow-glow transition-shadow duration-200">
          <BookOpen :size="16" class="text-white" stroke-width="2" />
        </div>
        <span class="text-xl font-bold text-text-heading tracking-tight">
          STUD<span class="text-primary-600">EX</span>
        </span>
      </RouterLink>

      <!-- Desktop nav links -->
      <div class="hidden md:flex items-center gap-1">
        <RouterLink
          v-for="link in navLinks"
          :key="link.to"
          :to="link.to"
          class="flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-medium text-text-muted hover:text-text-heading hover:bg-surface-100 transition-all duration-150"
          active-class="!text-primary-600 bg-primary-50"
        >
          <component :is="link.icon" :size="16" stroke-width="1.75" />
          {{ link.label }}
        </RouterLink>
      </div>

      <!-- Auth area -->
      <div class="flex items-center gap-3">
        <template v-if="auth.isLoggedIn">
          <RouterLink to="/profile" class="flex items-center gap-2 px-3 py-1.5 rounded-lg hover:bg-surface-100 transition-colors">
            <div class="w-7 h-7 rounded-full bg-primary-100 flex items-center justify-center text-primary-700 font-semibold text-xs">
              {{ auth.user?.name?.charAt(0)?.toUpperCase() }}
            </div>
            <span class="hidden sm:block text-sm font-medium text-text-body max-w-[120px] truncate">{{ auth.user?.name }}</span>
          </RouterLink>
          <RouterLink v-if="auth.user?.role === 'admin'" to="/admin" class="btn btn-ghost btn-sm hidden sm:flex">
            <Shield :size="14" stroke-width="1.75" />
            Адмін
          </RouterLink>
          <button @click="handleLogout" class="btn btn-ghost btn-sm text-red-500 hover:bg-red-50 hover:text-red-600">
            <LogOut :size="14" stroke-width="1.75" />
            <span class="hidden sm:block">Вийти</span>
          </button>
        </template>
        <template v-else>
          <RouterLink to="/login" class="btn btn-ghost btn-sm">Увійти</RouterLink>
          <RouterLink to="/register" class="btn btn-primary btn-sm">Реєстрація</RouterLink>
        </template>

        <!-- Mobile menu button -->
        <button @click="mobileOpen = !mobileOpen" class="md:hidden btn btn-ghost btn-sm">
          <Menu v-if="!mobileOpen" :size="18" />
          <X v-else :size="18" />
        </button>
      </div>
    </nav>

    <!-- Mobile menu -->
    <Transition name="slide-down">
      <div v-if="mobileOpen" class="md:hidden bg-white border-t border-surface-200 px-4 py-3 flex flex-col gap-1">
        <RouterLink
          v-for="link in navLinks"
          :key="link.to"
          :to="link.to"
          @click="mobileOpen = false"
          class="flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium text-text-muted hover:text-text-heading hover:bg-surface-100"
          active-class="!text-primary-600 bg-primary-50"
        >
          <component :is="link.icon" :size="16" />
          {{ link.label }}
        </RouterLink>
      </div>
    </Transition>
  </header>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { BookOpen, Compass, User, Shield, LogOut, Menu, X } from 'lucide-vue-next'
import { useAuthStore } from '../stores/auth'

const auth = useAuthStore()
const router = useRouter()
const mobileOpen = ref(false)

const navLinks = [
  { to: '/', label: 'Головна', icon: BookOpen },
  { to: '/discover', label: 'Каталог', icon: Compass },
]

function handleLogout() {
  auth.logout()
  router.push('/')
  mobileOpen.value = false
}
</script>

<style scoped>
.slide-down-enter-active,
.slide-down-leave-active { transition: all 0.2s ease; }
.slide-down-enter-from,
.slide-down-leave-to { opacity: 0; transform: translateY(-8px); }
</style>
