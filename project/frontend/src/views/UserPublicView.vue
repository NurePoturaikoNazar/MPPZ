<template>
  <div class="section">
    <div class="page-container max-w-4xl">
      <div v-if="loading" class="space-y-4">
        <div class="skeleton h-10 w-1/2 rounded-xl" />
        <div class="skeleton h-32 rounded-2xl" />
      </div>
      <div v-else-if="!profile" class="text-center py-24">
        <UserX :size="48" class="mx-auto mb-4 text-text-light" stroke-width="1.25" />
        <h2 class="text-xl font-semibold">Користувача не знайдено</h2>
      </div>
      <template v-else>
        <div class="card p-6 mb-6">
          <div class="flex items-center gap-5">
            <div class="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center text-white text-2xl font-bold">
              {{ profile.name.charAt(0) }}
            </div>
            <div>
              <h1 class="text-xl font-bold text-text-heading">{{ profile.name }}</h1>
              <div class="flex gap-2 mt-1">
                <span v-if="profile.group" class="badge badge-blue">{{ profile.group }}</span>
                <span v-if="profile.course" class="badge badge-gray">{{ profile.course }}-й курс</span>
              </div>
            </div>
            <div class="ml-auto flex gap-6 text-center">
              <div>
                <div class="text-xl font-bold text-primary-600">{{ profile.materials?.length || 0 }}</div>
                <div class="text-xs text-text-muted">матеріалів</div>
              </div>
              <div>
                <div class="text-xl font-bold text-emerald-600">{{ profile.totalLikes || 0 }}</div>
                <div class="text-xs text-text-muted">лайків</div>
              </div>
            </div>
          </div>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          <MaterialCard v-for="m in profile.materials" :key="m.id" :material="m" />
        </div>
        <div v-if="!profile.materials?.length" class="text-center py-16 text-text-muted card">
          <p>Цей користувач ще не завантажив матеріалів</p>
        </div>
      </template>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { UserX } from 'lucide-vue-next'
import MaterialCard from '../components/MaterialCard.vue'
import api from '../api'

const route = useRoute()
const profile = ref(null)
const loading = ref(true)

onMounted(async () => {
  try {
    const { data } = await api.get(`/users/${route.params.id}`)
    profile.value = data
  } catch {
    profile.value = null
  } finally {
    loading.value = false
  }
})
</script>
