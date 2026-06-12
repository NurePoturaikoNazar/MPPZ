import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import api from '../api'

export const useAuthStore = defineStore('auth', () => {
  const user  = ref(JSON.parse(localStorage.getItem('studex_user') || 'null'))
  const token = ref(localStorage.getItem('studex_token') || null)

  const isLoggedIn = computed(() => !!token.value)

  function setAuth(data) {
    user.value  = data.user
    token.value = data.token
    localStorage.setItem('studex_user',  JSON.stringify(data.user))
    localStorage.setItem('studex_token', data.token)
  }

  function logout() {
    user.value  = null
    token.value = null
    localStorage.removeItem('studex_user')
    localStorage.removeItem('studex_token')
  }

  async function login(email, password) {
    const { data } = await api.post('/auth/login', { email, password })
    setAuth(data)
  }

  async function register(payload) {
    const { data } = await api.post('/auth/register', payload)
    setAuth(data)
  }

  async function refreshProfile() {
    const { data } = await api.get('/users/me')
    user.value = { ...user.value, ...data }
    localStorage.setItem('studex_user', JSON.stringify(user.value))
  }

  return { user, token, isLoggedIn, login, register, logout, refreshProfile }
})
