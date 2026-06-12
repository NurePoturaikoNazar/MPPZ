<template>
  <div class="section">
    <div class="page-container">
      <h1 class="text-2xl font-bold text-text-heading mb-6">Каталог матеріалів</h1>

      <div class="flex flex-col lg:flex-row gap-6">
        <!-- SIDEBAR FILTERS -->
        <aside class="w-full lg:w-64 shrink-0">
          <div class="card p-5 sticky top-20">
            <div class="flex items-center justify-between mb-4">
              <h2 class="font-semibold text-text-heading flex items-center gap-2">
                <SlidersHorizontal :size="16" stroke-width="1.75" /> Фільтри
              </h2>
              <button @click="resetFilters" class="text-xs text-primary-600 hover:underline">Скинути</button>
            </div>

            <!-- Search -->
            <div class="mb-4">
              <label class="label">Пошук</label>
              <div class="relative">
                <Search :size="14" class="absolute left-3 top-1/2 -translate-y-1/2 text-text-light" stroke-width="1.75" />
                <input v-model="filters.q" @input="debouncedFetch" type="text" placeholder="Назва або ключові слова..." class="input pl-9 text-sm" id="discover-search" />
              </div>
            </div>

            <!-- Subject -->
            <div class="mb-4">
              <label class="label">Предмет</label>
              <select v-model="filters.subjectId" @change="fetchMaterials" class="input text-sm">
                <option value="">Усі предмети</option>
                <option v-for="s in subjects" :key="s.id" :value="s.id">{{ s.name }}</option>
              </select>
            </div>

            <!-- Teacher -->
            <div class="mb-4">
              <label class="label">Викладач</label>
              <select v-model="filters.teacherId" @change="fetchMaterials" class="input text-sm">
                <option value="">Усі викладачі</option>
                <option v-for="t in teachers" :key="t.id" :value="t.id">{{ t.fullName }}</option>
              </select>
            </div>

            <!-- File type -->
            <div class="mb-4">
              <label class="label">Тип файлу</label>
              <select v-model="filters.fileType" @change="fetchMaterials" class="input text-sm">
                <option value="">Усі типи</option>
                <option value="PDF">PDF</option>
                <option value="DOCX">DOCX</option>
                <option value="DOC">DOC</option>
                <option value="PNG">PNG / Зображення</option>
                <option value="ZIP">ZIP / Архів</option>
              </select>
            </div>

            <!-- Course -->
            <div class="mb-4">
              <label class="label">Курс</label>
              <select v-model="filters.course" @change="fetchMaterials" class="input text-sm">
                <option value="">Усі курси</option>
                <option value="1">1-й курс</option>
                <option value="2">2-й курс</option>
                <option value="3">3-й курс</option>
                <option value="4">4-й курс</option>
                <option value="5">Магістратура</option>
              </select>
            </div>

            <!-- Sort -->
            <div>
              <label class="label">Сортування</label>
              <select v-model="filters.sort" @change="fetchMaterials" class="input text-sm">
                <option value="newest">Спочатку нові</option>
                <option value="oldest">Спочатку старі</option>
                <option value="rating">За рейтингом</option>
              </select>
            </div>
          </div>
        </aside>

        <!-- RESULTS -->
        <div class="flex-1">
          <!-- Result count -->
          <div class="flex items-center justify-between mb-4">
            <p class="text-sm text-text-muted">
              <template v-if="!loading">
                Знайдено: <span class="font-semibold text-text-heading">{{ total }}</span> матеріалів
              </template>
              <span v-else class="skeleton inline-block w-32 h-4" />
            </p>
          </div>

          <!-- Loading skeletons -->
          <div v-if="loading" class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
            <div v-for="i in 6" :key="i" class="skeleton rounded-2xl h-48" />
          </div>

          <!-- Empty state -->
          <div v-else-if="!materials.length" class="text-center py-24 text-text-muted">
            <Search :size="48" class="mx-auto mb-4 opacity-20" stroke-width="1.25" />
            <h3 class="text-lg font-semibold text-text-heading mb-2">Нічого не знайдено</h3>
            <p class="text-sm">Спробуй змінити фільтри або пошуковий запит</p>
            <button @click="resetFilters" class="btn btn-secondary mt-4">Скинути фільтри</button>
          </div>

          <!-- Grid -->
          <div v-else class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
            <MaterialCard
              v-for="m in materials"
              :key="m.id"
              :material="m"
              class="animate-fade-in-up"
            />
          </div>

          <!-- Pagination -->
          <div v-if="totalPages > 1" class="flex justify-center gap-2 mt-8">
            <button
              v-for="p in totalPages"
              :key="p"
              @click="goPage(p)"
              class="w-9 h-9 rounded-lg text-sm font-medium transition-all duration-150"
              :class="p === page ? 'bg-primary-600 text-white shadow-sm' : 'bg-white border border-surface-200 text-text-muted hover:bg-surface-50'"
            >{{ p }}</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, watch } from 'vue'
import { useRoute } from 'vue-router'
import { Search, SlidersHorizontal } from 'lucide-vue-next'
import MaterialCard from '../components/MaterialCard.vue'
import api from '../api'

const route = useRoute()

const materials = ref([])
const subjects  = ref([])
const teachers  = ref([])
const loading   = ref(true)
const total     = ref(0)
const page      = ref(1)
const limit     = 12

const filters = reactive({
  q: route.query.q || '',
  subjectId: route.query.subjectId || '',
  teacherId: '',
  fileType: '',
  course: '',
  sort: route.query.sort || 'newest',
})

const totalPages = ref(0)

let debounceTimer = null
function debouncedFetch() {
  clearTimeout(debounceTimer)
  debounceTimer = setTimeout(fetchMaterials, 400)
}

async function fetchMaterials() {
  loading.value = true
  page.value = 1
  try {
    const params = { ...filters, page: page.value, limit }
    Object.keys(params).forEach(k => !params[k] && delete params[k])
    const { data } = await api.get('/materials', { params })
    materials.value = data.materials
    total.value = data.total
    totalPages.value = Math.ceil(data.total / limit)
  } catch (e) {
    console.error(e)
  } finally {
    loading.value = false
  }
}

async function goPage(p) {
  page.value = p
  loading.value = true
  try {
    const params = { ...filters, page: p, limit }
    Object.keys(params).forEach(k => !params[k] && delete params[k])
    const { data } = await api.get('/materials', { params })
    materials.value = data.materials
    total.value = data.total
    totalPages.value = Math.ceil(data.total / limit)
  } finally {
    loading.value = false
  }
}

function resetFilters() {
  Object.assign(filters, { q: '', subjectId: '', teacherId: '', fileType: '', course: '', sort: 'newest' })
  fetchMaterials()
}

onMounted(async () => {
  const [subjRes, teachRes] = await Promise.allSettled([
    api.get('/subjects'),
    api.get('/teachers'),
  ])
  if (subjRes.status === 'fulfilled') subjects.value = subjRes.value.data
  if (teachRes.status === 'fulfilled') teachers.value = teachRes.value.data
  await fetchMaterials()
})
</script>
