<template>
  <div class="min-h-screen bg-gradient-to-br from-primary-50 to-surface-100 flex items-center justify-center py-12 px-4">
    <div class="w-full max-w-md">
      <!-- Logo -->
      <div class="text-center mb-8">
        <div class="w-12 h-12 bg-primary-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-glow">
          <BookOpen :size="22" class="text-white" stroke-width="2" />
        </div>
        <h1 class="text-2xl font-extrabold text-text-heading">Вхід до STUDEX</h1>
        <p class="text-text-muted text-sm mt-1">Раді знову бачити тебе!</p>
      </div>

      <div class="card p-7">
        <form @submit.prevent="handleLogin" class="space-y-4">
          <div>
            <label class="label" for="login-email">Email</label>
            <div class="relative">
              <Mail :size="16" class="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-light" stroke-width="1.75" />
              <input id="login-email" v-model="email" type="email" class="input pl-10" placeholder="your@email.com" required autocomplete="email" />
            </div>
          </div>

          <div>
            <label class="label" for="login-password">Пароль</label>
            <div class="relative">
              <Lock :size="16" class="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-light" stroke-width="1.75" />
              <input id="login-password" v-model="password" :type="showPass ? 'text' : 'password'" class="input pl-10 pr-10" placeholder="••••••••" required autocomplete="current-password" />
              <button type="button" @click="showPass = !showPass" class="absolute right-3 top-1/2 -translate-y-1/2 text-text-light hover:text-text-muted transition-colors">
                <Eye v-if="!showPass" :size="16" stroke-width="1.75" />
                <EyeOff v-else :size="16" stroke-width="1.75" />
              </button>
            </div>
          </div>

          <p v-if="error" class="text-sm text-red-600 flex items-center gap-1.5 bg-red-50 px-3 py-2 rounded-lg">
            <AlertCircle :size="14" stroke-width="2" /> {{ error }}
          </p>

          <button type="submit" :disabled="loading" class="btn btn-primary w-full justify-center py-3 mt-2" id="login-submit">
            <Loader2 v-if="loading" :size="16" class="animate-spin" />
            Увійти
          </button>
        </form>

        <p class="text-center text-sm text-text-muted mt-5">
          Ще немає акаунту?
          <RouterLink to="/register" class="text-primary-600 font-semibold hover:underline">Зареєструватися</RouterLink>
        </p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { BookOpen, Mail, Lock, Eye, EyeOff, AlertCircle, Loader2 } from 'lucide-vue-next'
import { useAuthStore } from '../stores/auth'

const router = useRouter()
const auth = useAuthStore()

const email    = ref('')
const password = ref('')
const showPass = ref(false)
const loading  = ref(false)
const error    = ref('')

async function handleLogin() {
  loading.value = true
  error.value = ''
  try {
    await auth.login(email.value, password.value)
    router.push('/profile')
  } catch (e) {
    error.value = e.response?.data?.message || 'Помилка входу'
  } finally {
    loading.value = false
  }
}
</script>
