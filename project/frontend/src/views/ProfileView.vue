<template>
  <div class="section">
    <div class="page-container max-w-5xl">
      <div v-if="loading" class="space-y-4">
        <div class="skeleton h-10 w-1/3 rounded-xl" />
        <div class="skeleton h-32 rounded-2xl" />
      </div>

      <template v-else>
        <!-- Profile Header -->
        <div class="card p-6 mb-6">
          <div class="flex flex-col sm:flex-row items-start sm:items-center gap-5">
            <!-- Avatar -->
            <div class="w-20 h-20 rounded-2xl bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center text-white text-3xl font-bold shadow-glow">
              {{ profile?.name?.charAt(0) }}
            </div>

            <div class="flex-1 min-w-0">
              <h1 class="text-2xl font-bold text-text-heading mb-0.5">{{ profile?.name }}</h1>
              <p class="text-text-muted text-sm mb-3">{{ profile?.email }}</p>
              <div class="flex flex-wrap gap-2">
                <span v-if="profile?.group" class="badge badge-blue">{{ profile.group }}</span>
                <span v-if="profile?.course" class="badge badge-gray">{{ profile.course }}-й курс</span>
                <span class="badge badge-green flex items-center gap-1">
                  <Shield :size="10" /> {{ profile?.role === 'admin' ? 'Адміністратор' : 'Студент' }}
                </span>
              </div>
            </div>

            <!-- Stats -->
            <div class="flex gap-6 text-center">
              <div>
                <div class="text-2xl font-bold text-primary-600">{{ profile?.materials?.length || 0 }}</div>
                <div class="text-xs text-text-muted mt-0.5">матеріалів</div>
              </div>
              <div>
                <div class="text-2xl font-bold text-emerald-600">{{ profile?.totalLikes || 0 }}</div>
                <div class="text-xs text-text-muted mt-0.5">лайків</div>
              </div>
            </div>
          </div>
        </div>

        <!-- My materials -->
        <div class="flex items-center justify-between mb-5">
          <h2 class="text-lg font-bold text-text-heading">Мої матеріали</h2>
          <button @click="showUpload = true" class="btn btn-primary btn-sm" id="upload-btn">
            <Plus :size="16" stroke-width="2" /> Додати матеріал
          </button>
        </div>

        <div v-if="!profile?.materials?.length" class="text-center py-16 text-text-muted card">
          <Upload :size="40" class="mx-auto mb-3 opacity-30" stroke-width="1.25" />
          <p class="font-medium text-text-heading mb-1">У тебе ще немає завантажених матеріалів</p>
          <p class="text-sm">Поділись конспектами з іншими студентами!</p>
          <button @click="showUpload = true" class="btn btn-primary mt-4">
            <Plus :size="16" /> Завантажити перший матеріал
          </button>
        </div>

        <div v-else class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          <div v-for="m in profile.materials" :key="m.id" class="card group relative">
            <RouterLink :to="`/materials/${m.id}`" class="block p-5">
              <div class="flex items-center gap-2 mb-2">
                <FileText :size="16" class="text-primary-500" stroke-width="1.75" />
                <span v-if="m.subject" class="badge badge-blue text-xs">{{ m.subject.name }}</span>
              </div>
              <h3 class="font-semibold text-text-heading text-sm line-clamp-2 mb-2 group-hover:text-primary-600 transition-colors">{{ m.title }}</h3>
              <div class="flex items-center gap-3 text-xs text-text-muted">
                <span class="flex items-center gap-1">
                  <ThumbsUp :size="11" stroke-width="2" /> {{ m.ratingScore }}
                </span>
                <span>{{ formatDate(m.createdAt) }}</span>
              </div>
            </RouterLink>
            <!-- Actions overlay -->
            <div class="absolute top-3 right-3 flex gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
              <button @click.stop="openEdit(m)" class="w-7 h-7 rounded-lg bg-white border border-surface-200 flex items-center justify-center hover:bg-primary-50 hover:border-primary-200 transition-colors shadow-sm">
                <Pencil :size="12" class="text-primary-600" stroke-width="2" />
              </button>
              <button @click.stop="deleteMaterial(m.id)" class="w-7 h-7 rounded-lg bg-white border border-surface-200 flex items-center justify-center hover:bg-red-50 hover:border-red-200 transition-colors shadow-sm">
                <Trash2 :size="12" class="text-red-500" stroke-width="2" />
              </button>
            </div>
          </div>
        </div>
      </template>
    </div>

    <!-- Upload Modal -->
    <Teleport to="body">
      <Transition name="modal">
        <div v-if="showUpload" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
          <div class="bg-white rounded-3xl shadow-2xl w-full max-w-md p-6 animate-fade-in-up">
            <div class="flex items-center justify-between mb-5">
              <h3 class="text-lg font-bold text-text-heading">{{ editMode ? 'Редагувати матеріал' : 'Новий матеріал' }}</h3>
              <button @click="closeModal" class="btn btn-ghost btn-sm"><X :size="16" /></button>
            </div>

            <form @submit.prevent="submitMaterial" class="space-y-4">
              <div>
                <label class="label">Назва *</label>
                <input v-model="form.title" type="text" class="input" placeholder="Конспект з алгоритмів..." required id="material-title" />
              </div>
              <div>
                <label class="label">Опис</label>
                <textarea v-model="form.description" rows="3" class="input resize-none" placeholder="Короткий опис матеріалу..." id="material-description" />
              </div>
              <div class="grid grid-cols-2 gap-3">
                <div>
                  <label class="label">Предмет</label>
                  <select v-model="form.subjectId" class="input text-sm">
                    <option value="">— Не вказано —</option>
                    <option v-for="s in subjects" :key="s.id" :value="s.id">{{ s.name }}</option>
                  </select>
                </div>
                <div>
                  <label class="label">Курс</label>
                  <select v-model="form.course" class="input text-sm">
                    <option value="">— Не вказано —</option>
                    <option value="1">1-й курс</option>
                    <option value="2">2-й курс</option>
                    <option value="3">3-й курс</option>
                    <option value="4">4-й курс</option>
                    <option value="5">Магістратура</option>
                  </select>
                </div>
              </div>
              <div>
                <label class="label">Викладач</label>
                <select v-model="form.teacherId" class="input text-sm">
                  <option value="">— Не вказано —</option>
                  <option v-for="t in teachers" :key="t.id" :value="t.id">{{ t.fullName }}</option>
                </select>
              </div>

              <div v-if="!editMode">
                <label class="label">Файли * (до 20 МБ кожен)</label>
                <label class="flex flex-col items-center justify-center gap-2 p-6 border-2 border-dashed border-surface-300 rounded-xl cursor-pointer hover:border-primary-400 hover:bg-primary-50 transition-all group">
                  <Upload :size="24" class="text-text-muted group-hover:text-primary-600 transition-colors" stroke-width="1.5" />
                  <span class="text-sm text-text-muted group-hover:text-primary-600">Обрати файли або перетягнути сюди</span>
                  <span v-if="selectedFiles.length" class="text-xs text-primary-600 font-medium">{{ selectedFiles.length }} файл(ів) обрано</span>
                  <input type="file" multiple class="hidden" @change="onFileChange" id="file-input" />
                </label>
              </div>

              <p v-if="formError" class="text-sm text-red-600 flex items-center gap-1">
                <AlertCircle :size="14" /> {{ formError }}
              </p>

              <div class="flex gap-3 pt-2">
                <button type="button" @click="closeModal" class="btn btn-secondary flex-1">Скасувати</button>
                <button type="submit" :disabled="submitting" class="btn btn-primary flex-1">
                  <Loader2 v-if="submitting" :size="16" class="animate-spin" />
                  {{ editMode ? 'Зберегти' : 'Завантажити' }}
                </button>
              </div>
            </form>
          </div>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { Plus, Upload, FileText, ThumbsUp, Pencil, Trash2, X, AlertCircle, Loader2, Shield } from 'lucide-vue-next'
import { useAuthStore } from '../stores/auth'
import api from '../api'

const auth = useAuthStore()

const profile = ref(null)
const subjects = ref([])
const teachers = ref([])
const loading = ref(true)
const showUpload = ref(false)
const editMode = ref(false)
const editId = ref(null)
const submitting = ref(false)
const formError = ref('')
const selectedFiles = ref([])

const form = reactive({ title: '', description: '', subjectId: '', teacherId: '', course: '' })

function formatDate(d) {
  return new Date(d).toLocaleDateString('uk-UA', { day: 'numeric', month: 'short', year: 'numeric' })
}

function onFileChange(e) {
  selectedFiles.value = Array.from(e.target.files)
}

function closeModal() {
  showUpload.value = false
  editMode.value = false
  editId.value = null
  formError.value = ''
  Object.assign(form, { title: '', description: '', subjectId: '', teacherId: '', course: '' })
  selectedFiles.value = []
}

function openEdit(m) {
  editMode.value = true
  editId.value = m.id
  Object.assign(form, {
    title: m.title, description: m.description || '',
    subjectId: m.subjectId || '', teacherId: m.teacherId || '', course: m.course || '',
  })
  showUpload.value = true
}

async function submitMaterial() {
  submitting.value = true
  formError.value = ''
  try {
    if (editMode.value) {
      await api.put(`/materials/${editId.value}`, form)
    } else {
      if (!selectedFiles.value.length) { formError.value = 'Оберіть хоча б один файл'; submitting.value = false; return }
      const fd = new FormData()
      Object.entries(form).forEach(([k, v]) => v && fd.append(k, v))
      selectedFiles.value.forEach(f => fd.append('files', f))
      await api.post('/materials', fd)
    }
    await loadProfile()
    closeModal()
  } catch (e) {
    formError.value = e.response?.data?.message || 'Помилка при збереженні'
  } finally {
    submitting.value = false
  }
}

async function deleteMaterial(id) {
  if (!confirm('Видалити цей матеріал?')) return
  await api.delete(`/materials/${id}`)
  await loadProfile()
}

async function loadProfile() {
  const { data } = await api.get('/users/me')
  profile.value = data
}

onMounted(async () => {
  const [profRes, subjRes, teachRes] = await Promise.allSettled([
    api.get('/users/me'),
    api.get('/subjects'),
    api.get('/teachers'),
  ])
  if (profRes.status === 'fulfilled') profile.value = profRes.value.data
  if (subjRes.status === 'fulfilled') subjects.value = subjRes.value.data
  if (teachRes.status === 'fulfilled') teachers.value = teachRes.value.data
  loading.value = false
})
</script>

<style scoped>
.modal-enter-active, .modal-leave-active { transition: all 0.2s ease; }
.modal-enter-from, .modal-leave-to { opacity: 0; }
.modal-enter-from > div, .modal-leave-to > div { transform: scale(0.95); }
</style>
