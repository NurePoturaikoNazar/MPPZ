<template>
  <div class="section">
    <div class="page-container max-w-4xl">
      <!-- Loading -->
      <div v-if="loading" class="space-y-4">
        <div class="skeleton h-10 w-1/2 rounded-xl" />
        <div class="skeleton h-6 w-1/3 rounded-xl" />
        <div class="skeleton h-48 rounded-2xl mt-6" />
      </div>

      <!-- Error -->
      <div v-else-if="error" class="text-center py-24">
        <AlertCircle :size="48" class="mx-auto mb-4 text-red-400" stroke-width="1.25" />
        <h2 class="text-xl font-semibold text-text-heading mb-2">Матеріал не знайдено</h2>
        <RouterLink to="/discover" class="btn btn-secondary mt-4">← Назад до каталогу</RouterLink>
      </div>

      <!-- Content -->
      <template v-else-if="material">
        <!-- Breadcrumb -->
        <div class="flex items-center gap-2 text-sm text-text-muted mb-6">
          <RouterLink to="/" class="hover:text-primary-600">Головна</RouterLink>
          <ChevronRight :size="14" />
          <RouterLink to="/discover" class="hover:text-primary-600">Каталог</RouterLink>
          <ChevronRight :size="14" />
          <span class="text-text-heading truncate">{{ material.title }}</span>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <!-- Main content -->
          <div class="lg:col-span-2 space-y-5">
            <!-- Header card -->
            <div class="card p-6">
              <div class="flex items-start gap-4 mb-4">
                <div class="w-12 h-12 rounded-2xl flex items-center justify-center shrink-0" :class="mainTypeColor">
                  <component :is="mainTypeIcon" :size="24" class="text-white" stroke-width="1.75" />
                </div>
                <div class="flex-1 min-w-0">
                  <h1 class="text-xl font-bold text-text-heading leading-tight mb-1">{{ material.title }}</h1>
                  <div class="flex flex-wrap gap-2 text-sm text-text-muted">
                    <span v-if="material.subject" class="badge badge-blue">{{ material.subject.name }}</span>
                    <span v-if="material.course" class="badge badge-gray">{{ material.course }}-й курс</span>
                  </div>
                </div>
              </div>

              <p v-if="material.description" class="text-text-body leading-relaxed text-sm">{{ material.description }}</p>
              <p v-else class="text-text-light text-sm italic">Опис відсутній</p>
            </div>

            <!-- Files -->
            <div class="card p-6">
              <h2 class="font-semibold text-text-heading mb-4 flex items-center gap-2">
                <Paperclip :size="16" stroke-width="1.75" /> Файли ({{ material.files.length }})
              </h2>
              <div class="space-y-3">
                <div
                  v-for="file in material.files"
                  :key="file.id"
                  class="flex items-center justify-between p-3 bg-surface-50 rounded-xl border border-surface-200 hover:border-primary-200 transition-colors group"
                >
                  <div class="flex items-center gap-3">
                    <div class="w-9 h-9 rounded-lg bg-primary-100 flex items-center justify-center">
                      <FileText :size="16" class="text-primary-600" stroke-width="1.75" />
                    </div>
                    <div>
                      <p class="text-sm font-medium text-text-heading">{{ file.fileUrl.split('/').pop() }}</p>
                      <p class="text-xs text-text-muted">{{ file.fileType }} · {{ formatSize(file.fileSize) }}</p>
                    </div>
                  </div>
                  <a
                    :href="`http://localhost:3000${file.fileUrl}`"
                    :download="file.fileUrl.split('/').pop()"
                    class="btn btn-primary btn-sm opacity-80 group-hover:opacity-100"
                    id="download-btn"
                  >
                    <Download :size="14" stroke-width="2" />
                    Завантажити
                  </a>
                </div>
              </div>
            </div>

            <!-- Rating -->
            <div class="card p-6">
              <h2 class="font-semibold text-text-heading mb-4 flex items-center gap-2">
                <Star :size="16" stroke-width="1.75" /> Оцінити матеріал
              </h2>

              <div class="flex items-center gap-4">
                <button
                  @click="vote(1)"
                  :disabled="!auth.isLoggedIn"
                  class="flex items-center gap-2 px-5 py-2.5 rounded-xl border-2 font-semibold text-sm transition-all duration-150"
                  :class="userVote === 1
                    ? 'border-emerald-500 bg-emerald-50 text-emerald-700'
                    : 'border-surface-200 text-text-muted hover:border-emerald-400 hover:text-emerald-600'"
                  id="like-btn"
                >
                  <ThumbsUp :size="16" stroke-width="2" /> Корисно
                </button>

                <div class="text-2xl font-bold" :class="material.ratingScore >= 0 ? 'text-emerald-600' : 'text-red-500'">
                  {{ material.ratingScore > 0 ? '+' : '' }}{{ material.ratingScore }}
                </div>

                <button
                  @click="vote(-1)"
                  :disabled="!auth.isLoggedIn"
                  class="flex items-center gap-2 px-5 py-2.5 rounded-xl border-2 font-semibold text-sm transition-all duration-150"
                  :class="userVote === -1
                    ? 'border-red-500 bg-red-50 text-red-700'
                    : 'border-surface-200 text-text-muted hover:border-red-400 hover:text-red-600'"
                  id="dislike-btn"
                >
                  <ThumbsDown :size="16" stroke-width="2" /> Не корисно
                </button>
              </div>

              <p v-if="!auth.isLoggedIn" class="text-xs text-text-muted mt-3">
                <RouterLink to="/login" class="text-primary-600 hover:underline">Увійди</RouterLink>, щоб оцінити матеріал
              </p>
            </div>
          </div>

          <!-- Sidebar info -->
          <div class="space-y-5">
            <!-- Author -->
            <div class="card p-5">
              <h3 class="font-semibold text-text-heading mb-3 text-sm uppercase tracking-wide">Автор</h3>
              <RouterLink :to="`/users/${material.user.id}`" class="flex items-center gap-3 group">
                <div class="w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center text-primary-700 font-bold text-sm">
                  {{ material.user.name?.charAt(0) }}
                </div>
                <div>
                  <p class="text-sm font-semibold text-text-heading group-hover:text-primary-600 transition-colors">{{ material.user.name }}</p>
                  <p class="text-xs text-text-muted">{{ material.user.group || 'Студент' }}</p>
                </div>
                <ExternalLink :size="14" class="ml-auto text-text-light group-hover:text-primary-600 transition-colors" stroke-width="1.75" />
              </RouterLink>
            </div>

            <!-- Meta -->
            <div class="card p-5 space-y-3">
              <h3 class="font-semibold text-text-heading text-sm uppercase tracking-wide">Деталі</h3>
              <div v-if="material.teacher" class="flex items-center gap-2 text-sm">
                <GraduationCap :size="14" class="text-text-muted" stroke-width="1.75" />
                <span class="text-text-muted">Викладач:</span>
                <span class="font-medium text-text-body">{{ material.teacher.fullName }}</span>
              </div>
              <div class="flex items-center gap-2 text-sm">
                <Calendar :size="14" class="text-text-muted" stroke-width="1.75" />
                <span class="text-text-muted">Додано:</span>
                <span class="font-medium text-text-body">{{ formatDate(material.createdAt) }}</span>
              </div>
              <div class="flex items-center gap-2 text-sm">
                <Files :size="14" class="text-text-muted" stroke-width="1.75" />
                <span class="text-text-muted">Файлів:</span>
                <span class="font-medium text-text-body">{{ material.files.length }}</span>
              </div>
            </div>
          </div>
        </div>
      </template>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import {
  FileText, Download, ThumbsUp, ThumbsDown, Star, ChevronRight,
  AlertCircle, Paperclip, ExternalLink, GraduationCap, Calendar, Files, File, Image, Archive
} from 'lucide-vue-next'
import { useAuthStore } from '../stores/auth'
import api from '../api'

const route = useRoute()
const auth = useAuthStore()

const material = ref(null)
const loading = ref(true)
const error = ref(false)
const userVote = ref(null)

const typeMap = {
  PDF:  { icon: FileText, bg: 'bg-red-500' },
  DOCX: { icon: FileText, bg: 'bg-blue-500' },
  DOC:  { icon: FileText, bg: 'bg-blue-500' },
  PNG:  { icon: Image,    bg: 'bg-purple-500' },
  JPG:  { icon: Image,    bg: 'bg-purple-500' },
  ZIP:  { icon: Archive,  bg: 'bg-yellow-500' },
}

const mainTypeIcon  = computed(() => typeMap[material.value?.files?.[0]?.fileType]?.icon ?? File)
const mainTypeColor = computed(() => typeMap[material.value?.files?.[0]?.fileType]?.bg ?? 'bg-slate-500')

function formatSize(bytes) {
  if (!bytes) return ''
  if (bytes < 1024) return bytes + ' B'
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB'
  return (bytes / (1024 * 1024)).toFixed(1) + ' MB'
}

function formatDate(d) {
  return new Date(d).toLocaleDateString('uk-UA', { day: 'numeric', month: 'long', year: 'numeric' })
}

async function vote(type) {
  if (!auth.isLoggedIn) return
  try {
    const { data } = await api.post(`/materials/${material.value.id}/vote`, { voteType: type })
    material.value.ratingScore = data.ratingScore

    // Update userVote toggle logic
    if (userVote.value === type) userVote.value = null
    else userVote.value = type
  } catch (e) {
    console.error(e)
  }
}

onMounted(async () => {
  try {
    const { data } = await api.get(`/materials/${route.params.id}`)
    material.value = data

    // Determine current user's vote
    if (auth.isLoggedIn) {
      const myVote = data.votes.find(v => v.userId === auth.user.id)
      if (myVote) userVote.value = myVote.voteType
    }
  } catch {
    error.value = true
  } finally {
    loading.value = false
  }
})
</script>
