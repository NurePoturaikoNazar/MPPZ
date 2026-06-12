<template>
  <div>
    <!-- HERO SECTION -->
    <section class="relative overflow-hidden bg-gradient-to-br from-primary-900 via-primary-800 to-primary-600 text-white">
      <!-- Decorative blobs -->
      <div class="absolute inset-0 overflow-hidden pointer-events-none">
        <div class="absolute -top-32 -right-32 w-96 h-96 bg-primary-500 opacity-20 rounded-full blur-3xl" />
        <div class="absolute -bottom-24 -left-24 w-80 h-80 bg-blue-300 opacity-10 rounded-full blur-3xl" />
        <div class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-white opacity-[0.03] rounded-full" />
      </div>

      <div class="page-container relative py-24 md:py-32">
        <div class="max-w-3xl mx-auto text-center">
          <!-- Badge -->
          <div class="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm border border-white/20 rounded-full px-4 py-1.5 text-sm font-medium mb-6 animate-fade-in">
            <Sparkles :size="14" stroke-width="2" />
            Студентська платформа НУЕТ
          </div>

          <h1 class="text-4xl md:text-5xl lg:text-6xl font-extrabold leading-tight mb-6 animate-fade-in-up">
            Знання, якими<br />
            <span class="text-transparent bg-clip-text bg-gradient-to-r from-blue-200 to-cyan-200">
              варто ділитися
            </span>
          </h1>

          <p class="text-lg text-blue-100 mb-10 max-w-xl mx-auto animate-fade-in-up" style="animation-delay:.1s">
            Знаходь конспекти, лекції та лабораторні роботи від найкращих студентів — або ділись своїми матеріалами з усіма.
          </p>

          <!-- Search bar -->
          <div class="flex gap-3 max-w-xl mx-auto animate-fade-in-up" style="animation-delay:.2s">
            <div class="flex-1 relative">
              <Search :size="18" class="absolute left-4 top-1/2 -translate-y-1/2 text-white/50" stroke-width="1.75" />
              <input
                v-model="searchQ"
                @keyup.enter="goSearch"
                type="text"
                placeholder="Пошук матеріалів..."
                class="w-full bg-white/10 backdrop-blur-sm border border-white/20 rounded-xl pl-11 pr-4 py-3 text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-white/40 transition-all"
                id="hero-search"
              />
            </div>
            <button @click="goSearch" class="bg-white text-primary-700 hover:bg-blue-50 font-semibold px-6 py-3 rounded-xl transition-all duration-200 shadow-lg hover:shadow-xl active:scale-[0.98] whitespace-nowrap flex items-center gap-2">
              <Search :size="16" stroke-width="2" />
              Знайти
            </button>
          </div>

          <!-- Stats -->
          <div class="flex items-center justify-center gap-8 mt-12 animate-fade-in-up" style="animation-delay:.3s">
            <div v-for="s in stats" :key="s.label" class="text-center">
              <div class="text-2xl font-bold text-white">{{ s.value }}</div>
              <div class="text-xs text-blue-200 mt-0.5">{{ s.label }}</div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- POPULAR CATEGORIES -->
    <section class="section">
      <div class="page-container">
        <div class="flex items-end justify-between mb-8">
          <div>
            <p class="text-sm font-medium text-primary-600 uppercase tracking-widest mb-1">Категорії</p>
            <h2 class="text-2xl font-bold text-text-heading">Популярні предмети</h2>
          </div>
          <RouterLink to="/discover" class="btn btn-secondary btn-sm">
            Усі предмети <ArrowRight :size="14" />
          </RouterLink>
        </div>

        <div v-if="loadingSubjects" class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          <div v-for="i in 5" :key="i" class="skeleton h-24 rounded-2xl" />
        </div>
        <div v-else class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          <RouterLink
            v-for="(subj, i) in subjects.slice(0, 10)"
            :key="subj.id"
            :to="`/discover?subjectId=${subj.id}`"
            class="card-hover flex flex-col items-center justify-center gap-2 p-5 text-center group cursor-pointer"
            :style="`animation-delay:${i * 0.05}s`"
          >
            <div class="w-10 h-10 rounded-xl flex items-center justify-center transition-transform group-hover:scale-110"
                 :style="`background:${categoryColors[i % categoryColors.length]}`">
              <component :is="categoryIcons[i % categoryIcons.length]" :size="18" class="text-white" stroke-width="1.75" />
            </div>
            <span class="text-xs font-semibold text-text-heading leading-tight">{{ subj.name }}</span>
          </RouterLink>
        </div>
      </div>
    </section>

    <!-- TOP MATERIALS -->
    <section class="section bg-surface-100">
      <div class="page-container">
        <div class="flex items-end justify-between mb-8">
          <div>
            <p class="text-sm font-medium text-primary-600 uppercase tracking-widest mb-1">Топ тижня</p>
            <h2 class="text-2xl font-bold text-text-heading">Найпопулярніші матеріали</h2>
          </div>
          <RouterLink to="/discover?sort=rating" class="btn btn-secondary btn-sm">
            Усі матеріали <ArrowRight :size="14" />
          </RouterLink>
        </div>

        <div v-if="loadingTop" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <div v-for="i in 4" :key="i" class="skeleton h-48 rounded-2xl" />
        </div>
        <div v-else-if="topMaterials.length" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <MaterialCard
            v-for="m in topMaterials"
            :key="m.id"
            :material="m"
            class="animate-fade-in-up"
          />
        </div>
        <div v-else class="text-center py-16 text-text-muted">
          <BookOpen :size="40" class="mx-auto mb-3 opacity-30" stroke-width="1.25" />
          <p>Матеріали ще не додані. Будь першим!</p>
          <RouterLink v-if="auth.isLoggedIn" to="/profile" class="btn btn-primary mt-4">
            <Plus :size="16" /> Додати матеріал
          </RouterLink>
        </div>
      </div>
    </section>

    <!-- CTA SECTION -->
    <section class="section">
      <div class="page-container">
        <div class="bg-gradient-to-r from-primary-600 to-primary-800 rounded-3xl p-10 md:p-14 text-white text-center relative overflow-hidden">
          <div class="absolute inset-0 pointer-events-none">
            <div class="absolute top-0 right-0 w-72 h-72 bg-white opacity-5 rounded-full -translate-y-1/2 translate-x-1/2" />
          </div>
          <div class="relative">
            <h2 class="text-3xl font-extrabold mb-3">Готовий поділитись знаннями?</h2>
            <p class="text-blue-100 mb-8 max-w-md mx-auto">Завантаж свої конспекти та допоможи іншим студентам — а вони допоможуть тобі.</p>
            <div class="flex gap-3 justify-center flex-wrap">
              <RouterLink v-if="!auth.isLoggedIn" to="/register" class="bg-white text-primary-700 hover:bg-blue-50 font-semibold px-8 py-3 rounded-xl transition-all duration-200 shadow-lg flex items-center gap-2">
                <UserPlus :size="18" stroke-width="2" />
                Приєднатися безкоштовно
              </RouterLink>
              <RouterLink v-else to="/profile" class="bg-white text-primary-700 hover:bg-blue-50 font-semibold px-8 py-3 rounded-xl transition-all duration-200 shadow-lg flex items-center gap-2">
                <Upload :size="18" stroke-width="2" />
                Завантажити матеріал
              </RouterLink>
              <RouterLink to="/discover" class="border border-white/40 hover:bg-white/10 font-semibold px-8 py-3 rounded-xl transition-all flex items-center gap-2">
                <Compass :size="18" stroke-width="2" />
                Переглянути каталог
              </RouterLink>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- FOOTER -->
    <footer class="bg-text-heading text-white">
      <div class="page-container py-10">
        <div class="flex flex-col md:flex-row items-center justify-between gap-6">
          <div class="flex items-center gap-2">
            <div class="w-7 h-7 bg-primary-500 rounded-lg flex items-center justify-center">
              <BookOpen :size="14" class="text-white" stroke-width="2" />
            </div>
            <span class="font-bold text-lg">STUD<span class="text-primary-400">EX</span></span>
          </div>
          <div class="flex gap-6 text-sm text-slate-400">
            <a href="#" class="hover:text-white transition-colors">Про нас</a>
            <a href="mailto:support@studex.ua" class="hover:text-white transition-colors">Підтримка</a>
            <a href="https://github.com" target="_blank" class="hover:text-white transition-colors flex items-center gap-1">
              <Github :size="14" /> GitHub
            </a>
          </div>
          <p class="text-xs text-slate-500">© 2025 STUDEX. Всі права захищені.</p>
        </div>
      </div>
    </footer>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { Search, Sparkles, ArrowRight, BookOpen, Plus, UserPlus, Upload, Compass, Github,
  Calculator, Code2, Atom, Database, Network, Binary, FlaskConical, Languages, BarChart3, BookMarked } from 'lucide-vue-next'
import MaterialCard from '../components/MaterialCard.vue'
import { useAuthStore } from '../stores/auth'
import api from '../api'

const router = useRouter()
const auth = useAuthStore()

const searchQ = ref('')
const subjects = ref([])
const topMaterials = ref([])
const loadingSubjects = ref(true)
const loadingTop = ref(true)

const stats = [
  { value: '500+', label: 'Матеріалів' },
  { value: '200+', label: 'Студентів' },
  { value: '20+',  label: 'Предметів' },
]

const categoryColors = ['#2563eb','#7c3aed','#059669','#dc2626','#d97706','#0891b2','#9333ea','#16a34a','#e11d48','#0369a1']
const categoryIcons  = [Calculator, Code2, Atom, Database, Network, Binary, FlaskConical, Languages, BarChart3, BookMarked]

function goSearch() {
  if (searchQ.value.trim()) {
    router.push({ path: '/discover', query: { q: searchQ.value.trim() } })
  } else {
    router.push('/discover')
  }
}

onMounted(async () => {
  const [subjRes, topRes] = await Promise.allSettled([
    api.get('/subjects'),
    api.get('/materials/top'),
  ])
  if (subjRes.status === 'fulfilled') subjects.value = subjRes.value.data
  if (topRes.status === 'fulfilled') topMaterials.value = topRes.value.data
  loadingSubjects.value = false
  loadingTop.value = false
})
</script>
