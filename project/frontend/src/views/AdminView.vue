<template>
  <div class="section">
    <div class="page-container">
      <!-- Header -->
      <div class="flex items-center gap-3 mb-8">
        <div class="w-10 h-10 bg-primary-600 rounded-xl flex items-center justify-center">
          <Shield :size="20" class="text-white" stroke-width="2" />
        </div>
        <div>
          <h1 class="text-2xl font-bold text-text-heading">Панель адміністратора</h1>
          <p class="text-sm text-text-muted">STUDEX — Управління платформою</p>
        </div>
      </div>

      <!-- Stats cards -->
      <div class="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
        <div v-for="s in statCards" :key="s.label" class="card p-5">
          <div class="flex items-center justify-between mb-3">
            <div class="w-9 h-9 rounded-xl flex items-center justify-center" :class="s.color">
              <component :is="s.icon" :size="18" class="text-white" stroke-width="1.75" />
            </div>
          </div>
          <div class="text-2xl font-bold text-text-heading">{{ stats ? stats[s.key] : '—' }}</div>
          <div class="text-xs text-text-muted mt-0.5">{{ s.label }}</div>
        </div>
      </div>

      <!-- Tabs -->
      <div class="flex gap-1 bg-surface-100 p-1 rounded-xl mb-6 w-fit">
        <button
          v-for="tab in tabs"
          :key="tab.id"
          @click="activeTab = tab.id"
          class="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-150"
          :class="activeTab === tab.id ? 'bg-white text-text-heading shadow-sm' : 'text-text-muted hover:text-text-heading'"
        >
          <component :is="tab.icon" :size="15" stroke-width="1.75" />
          {{ tab.label }}
        </button>
      </div>

      <!-- MATERIALS TAB -->
      <div v-if="activeTab === 'materials'">
        <div class="card overflow-hidden">
          <div class="p-4 border-b border-surface-200 flex items-center justify-between">
            <h2 class="font-semibold text-text-heading">Всі матеріали</h2>
            <span class="badge badge-gray">{{ adminMaterials.length }}</span>
          </div>
          <div v-if="loadingMaterials" class="p-8 text-center text-text-muted">
            <Loader2 :size="24" class="animate-spin mx-auto" />
          </div>
          <div v-else class="overflow-x-auto">
            <table class="w-full text-sm">
              <thead class="bg-surface-50">
                <tr>
                  <th class="px-4 py-3 text-left text-xs font-semibold text-text-muted uppercase tracking-wide">Назва</th>
                  <th class="px-4 py-3 text-left text-xs font-semibold text-text-muted uppercase tracking-wide">Автор</th>
                  <th class="px-4 py-3 text-left text-xs font-semibold text-text-muted uppercase tracking-wide">Предмет</th>
                  <th class="px-4 py-3 text-left text-xs font-semibold text-text-muted uppercase tracking-wide">Рейтинг</th>
                  <th class="px-4 py-3 text-left text-xs font-semibold text-text-muted uppercase tracking-wide">Дата</th>
                  <th class="px-4 py-3 text-right text-xs font-semibold text-text-muted uppercase tracking-wide">Дії</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-surface-100">
                <tr v-for="m in adminMaterials" :key="m.id" class="hover:bg-surface-50 transition-colors">
                  <td class="px-4 py-3 font-medium text-text-heading max-w-[200px] truncate">{{ m.title }}</td>
                  <td class="px-4 py-3 text-text-muted">{{ m.user.name }}</td>
                  <td class="px-4 py-3">
                    <span v-if="m.subject" class="badge badge-blue">{{ m.subject.name }}</span>
                    <span v-else class="text-text-light">—</span>
                  </td>
                  <td class="px-4 py-3">
                    <span :class="m.ratingScore >= 0 ? 'text-emerald-600' : 'text-red-500'" class="font-semibold">
                      {{ m.ratingScore > 0 ? '+' : '' }}{{ m.ratingScore }}
                    </span>
                  </td>
                  <td class="px-4 py-3 text-text-muted">{{ formatDate(m.createdAt) }}</td>
                  <td class="px-4 py-3 text-right">
                    <button @click="deleteMaterial(m.id)" class="btn btn-danger btn-sm">
                      <Trash2 :size="13" stroke-width="2" /> Видалити
                    </button>
                  </td>
                </tr>
                <tr v-if="!adminMaterials.length">
                  <td colspan="6" class="px-4 py-12 text-center text-text-muted">Матеріалів ще немає</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <!-- USERS TAB -->
      <div v-else-if="activeTab === 'users'">
        <div class="card overflow-hidden">
          <div class="p-4 border-b border-surface-200 flex items-center justify-between">
            <h2 class="font-semibold text-text-heading">Всі користувачі</h2>
            <span class="badge badge-gray">{{ adminUsers.length }}</span>
          </div>
          <div v-if="loadingUsers" class="p-8 text-center text-text-muted">
            <Loader2 :size="24" class="animate-spin mx-auto" />
          </div>
          <div v-else class="overflow-x-auto">
            <table class="w-full text-sm">
              <thead class="bg-surface-50">
                <tr>
                  <th class="px-4 py-3 text-left text-xs font-semibold text-text-muted uppercase tracking-wide">Користувач</th>
                  <th class="px-4 py-3 text-left text-xs font-semibold text-text-muted uppercase tracking-wide">Роль</th>
                  <th class="px-4 py-3 text-left text-xs font-semibold text-text-muted uppercase tracking-wide">Матеріалів</th>
                  <th class="px-4 py-3 text-left text-xs font-semibold text-text-muted uppercase tracking-wide">Статус</th>
                  <th class="px-4 py-3 text-left text-xs font-semibold text-text-muted uppercase tracking-wide">Дата</th>
                  <th class="px-4 py-3 text-right text-xs font-semibold text-text-muted uppercase tracking-wide">Дії</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-surface-100">
                <tr v-for="u in adminUsers" :key="u.id" class="hover:bg-surface-50 transition-colors">
                  <td class="px-4 py-3">
                    <div class="flex items-center gap-2">
                      <div class="w-7 h-7 rounded-full bg-primary-100 flex items-center justify-center text-primary-700 font-bold text-xs">{{ u.name.charAt(0) }}</div>
                      <div>
                        <p class="font-medium text-text-heading">{{ u.name }}</p>
                        <p class="text-xs text-text-muted">{{ u.email }}</p>
                      </div>
                    </div>
                  </td>
                  <td class="px-4 py-3">
                    <span :class="u.role === 'admin' ? 'badge-blue' : 'badge-gray'" class="badge">{{ u.role }}</span>
                  </td>
                  <td class="px-4 py-3 text-text-muted">{{ u._count.materials }}</td>
                  <td class="px-4 py-3">
                    <span :class="u.isBanned ? 'badge bg-red-100 text-red-700' : 'badge-green'">
                      {{ u.isBanned ? 'Заблокований' : 'Активний' }}
                    </span>
                  </td>
                  <td class="px-4 py-3 text-text-muted">{{ formatDate(u.createdAt) }}</td>
                  <td class="px-4 py-3 text-right">
                    <button
                      v-if="u.role !== 'admin'"
                      @click="toggleBan(u)"
                      :class="u.isBanned ? 'btn-secondary' : 'btn-danger'"
                      class="btn btn-sm"
                    >
                      <Ban v-if="!u.isBanned" :size="13" stroke-width="2" />
                      <CheckCircle v-else :size="13" stroke-width="2" />
                      {{ u.isBanned ? 'Розблокувати' : 'Заблокувати' }}
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <!-- SUBJECTS & TEACHERS TAB -->
      <div v-else-if="activeTab === 'refs'" class="grid grid-cols-1 md:grid-cols-2 gap-6">
        <!-- Subjects -->
        <div class="card p-5">
          <h3 class="font-semibold text-text-heading mb-4">Предмети</h3>
          <div class="flex gap-2 mb-4">
            <input v-model="newSubject" type="text" class="input text-sm flex-1" placeholder="Назва предмету..." id="new-subject" />
            <button @click="addSubject" class="btn btn-primary btn-sm"><Plus :size="14" /> Додати</button>
          </div>
          <div class="space-y-2 max-h-72 overflow-y-auto">
            <div v-for="s in subjects" :key="s.id" class="flex items-center justify-between px-3 py-2 bg-surface-50 rounded-lg text-sm">
              <span>{{ s.name }}</span>
              <button @click="deleteSubject(s.id)" class="text-text-light hover:text-red-500 transition-colors">
                <Trash2 :size="13" stroke-width="2" />
              </button>
            </div>
          </div>
        </div>

        <!-- Teachers -->
        <div class="card p-5">
          <h3 class="font-semibold text-text-heading mb-4">Викладачі</h3>
          <div class="flex gap-2 mb-4">
            <input v-model="newTeacher" type="text" class="input text-sm flex-1" placeholder="ПІБ викладача..." id="new-teacher" />
            <button @click="addTeacher" class="btn btn-primary btn-sm"><Plus :size="14" /> Додати</button>
          </div>
          <div class="space-y-2 max-h-72 overflow-y-auto">
            <div v-for="t in teachers" :key="t.id" class="flex items-center justify-between px-3 py-2 bg-surface-50 rounded-lg text-sm">
              <span>{{ t.fullName }}</span>
              <button @click="deleteTeacher(t.id)" class="text-text-light hover:text-red-500 transition-colors">
                <Trash2 :size="13" stroke-width="2" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import {
  Shield, Users, FileStack, Files, TrendingUp, CalendarCheck,
  Trash2, Ban, CheckCircle, Plus, Loader2, BookOpen, GraduationCap
} from 'lucide-vue-next'
import api from '../api'

const activeTab = ref('materials')
const stats = ref(null)
const adminMaterials = ref([])
const adminUsers = ref([])
const subjects = ref([])
const teachers = ref([])
const loadingMaterials = ref(true)
const loadingUsers = ref(true)
const newSubject = ref('')
const newTeacher = ref('')

const tabs = [
  { id: 'materials', label: 'Матеріали',   icon: FileStack },
  { id: 'users',     label: 'Користувачі', icon: Users },
  { id: 'refs',      label: 'Довідники',   icon: BookOpen },
]

const statCards = [
  { key: 'totalUsers',      label: 'Користувачів',  icon: Users,          color: 'bg-primary-500' },
  { key: 'totalMaterials',  label: 'Матеріалів',    icon: FileStack,      color: 'bg-purple-500'  },
  { key: 'totalFiles',      label: 'Файлів',        icon: Files,          color: 'bg-cyan-500'    },
  { key: 'materialsToday',  label: 'Матеріалів/д.',  icon: TrendingUp,     color: 'bg-emerald-500' },
  { key: 'usersToday',      label: 'Нових/д.',       icon: CalendarCheck,  color: 'bg-orange-500'  },
]

function formatDate(d) {
  return new Date(d).toLocaleDateString('uk-UA', { day: 'numeric', month: 'short', year: 'numeric' })
}

async function deleteMaterial(id) {
  if (!confirm('Видалити матеріал?')) return
  await api.delete(`/admin/materials/${id}`)
  adminMaterials.value = adminMaterials.value.filter(m => m.id !== id)
}

async function toggleBan(u) {
  const { data } = await api.put(`/admin/users/${u.id}/ban`)
  u.isBanned = data.isBanned
}

async function addSubject() {
  if (!newSubject.value.trim()) return
  const { data } = await api.post('/subjects', { name: newSubject.value.trim() })
  subjects.value.push(data)
  newSubject.value = ''
}

async function deleteSubject(id) {
  await api.delete(`/subjects/${id}`)
  subjects.value = subjects.value.filter(s => s.id !== id)
}

async function addTeacher() {
  if (!newTeacher.value.trim()) return
  const { data } = await api.post('/teachers', { fullName: newTeacher.value.trim() })
  teachers.value.push(data)
  newTeacher.value = ''
}

async function deleteTeacher(id) {
  await api.delete(`/teachers/${id}`)
  teachers.value = teachers.value.filter(t => t.id !== id)
}

onMounted(async () => {
  const [statsRes, matsRes, usersRes, subjRes, teachRes] = await Promise.allSettled([
    api.get('/admin/stats'),
    api.get('/admin/materials'),
    api.get('/admin/users'),
    api.get('/subjects'),
    api.get('/teachers'),
  ])
  if (statsRes.status === 'fulfilled') stats.value = statsRes.value.data
  if (matsRes.status  === 'fulfilled') { adminMaterials.value = matsRes.value.data; loadingMaterials.value = false }
  if (usersRes.status === 'fulfilled') { adminUsers.value = usersRes.value.data; loadingUsers.value = false }
  if (subjRes.status  === 'fulfilled') subjects.value = subjRes.value.data
  if (teachRes.status === 'fulfilled') teachers.value = teachRes.value.data
})
</script>
