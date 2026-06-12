<template>
  <div class="min-h-screen bg-gradient-to-br from-primary-50 to-surface-100 flex items-center justify-center py-12 px-4">
    <div class="w-full max-w-md">
      <div class="text-center mb-8">
        <div class="w-12 h-12 bg-primary-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-glow">
          <BookOpen :size="22" class="text-white" stroke-width="2" />
        </div>
        <h1 class="text-2xl font-extrabold text-text-heading">Реєстрація в STUDEX</h1>
        <p class="text-text-muted text-sm mt-1">Приєднуйся до спільноти студентів</p>
      </div>

      <div class="card p-7">
        <form @submit.prevent="handleRegister" class="space-y-4">
          <div>
            <label class="label" for="reg-name">Повне ім'я *</label>
            <div class="relative">
              <User :size="16" class="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-light" stroke-width="1.75" />
              <input id="reg-name" v-model="form.name" type="text" class="input pl-10" placeholder="Іван Петренко" required />
            </div>
          </div>
          <div>
            <label class="label" for="reg-email">Email *</label>
            <div class="relative">
              <Mail :size="16" class="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-light" stroke-width="1.75" />
              <input id="reg-email" v-model="form.email" type="email" class="input pl-10" placeholder="your@email.com" required />
            </div>
          </div>
          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="label" for="reg-group">Група</label>
              <input id="reg-group" v-model="form.group" type="text" class="input" placeholder="ПЗПІ-23-1" />
            </div>
            <div>
              <label class="label" for="reg-course">Курс</label>
              <select id="reg-course" v-model="form.course" class="input text-sm">
                <option value="">— —</option>
                <option value="1">1-й</option>
                <option value="2">2-й</option>
                <option value="3">3-й</option>
                <option value="4">4-й</option>
                <option value="5">Маг.</option>
              </select>
            </div>
          </div>
          <div>
            <label class="label" for="reg-password">Пароль *</label>
            <div class="relative">
              <Lock :size="16" class="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-light" stroke-width="1.75" />
              <input id="reg-password" v-model="form.password" :type="showPass ? 'text' : 'password'" class="input pl-10 pr-10" placeholder="Мінімум 6 символів" required minlength="6" />
              <button type="button" @click="showPass = !showPass" class="absolute right-3 top-1/2 -translate-y-1/2 text-text-light hover:text-text-muted">
                <Eye v-if="!showPass" :size="16" stroke-width="1.75" />
                <EyeOff v-else :size="16" stroke-width="1.75" />
              </button>
            </div>
          </div>

          <p v-if="error" class="text-sm text-red-600 flex items-center gap-1.5 bg-red-50 px-3 py-2 rounded-lg">
            <AlertCircle :size="14" /> {{ error }}
          </p>

          <button type="submit" :disabled="loading" class="btn btn-primary w-full justify-center py-3 mt-2" id="register-submit">
            <Loader2 v-if="loading" :size="16" class="animate-spin" />
            Створити акаунт
          </button>
        </form>

        <p class="text-center text-sm text-text-muted mt-5">
          Вже маєш акаунт?
          <RouterLink to="/login" class="text-primary-600 font-semibold hover:underline">Увійти</RouterLink>
        </p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { BookOpen, User, Mail, Lock, Eye, EyeOff, AlertCircle, Loader2 } from 'lucide-vue-next'
import { useAuthStore } from '../stores/auth'

const router = useRouter()
const auth = useAuthStore()

const form = reactive({ name: '', email: '', password: '', group: '', course: '' })
const showPass = ref(false)
const loading  = ref(false)
const error    = ref('')

async function handleRegister() {
  loading.value = true
  error.value = ''
  try {
    await auth.register(form)
    router.push('/profile')
  } catch (e) {
    error.value = e.response?.data?.message || 'Помилка реєстрації'
  } finally {
    loading.value = false
  }
}
</script>
