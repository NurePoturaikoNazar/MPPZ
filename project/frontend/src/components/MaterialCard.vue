<template>
  <RouterLink :to="`/materials/${material.id}`" class="card-hover block group cursor-pointer">
    <!-- File type color bar -->
    <div class="h-1 rounded-t-2xl" :class="typeColor" />

    <div class="p-5">
      <!-- Header: icon + type badge -->
      <div class="flex items-start justify-between mb-3">
        <div class="w-10 h-10 rounded-xl flex items-center justify-center shrink-0" :class="typeIconBg">
          <component :is="typeIcon" :size="20" class="text-white" stroke-width="1.75" />
        </div>
        <span class="badge" :class="typeBadge">{{ primaryFile?.fileType || 'FILE' }}</span>
      </div>

      <!-- Title -->
      <h3 class="font-semibold text-text-heading text-sm leading-snug line-clamp-2 mb-2 group-hover:text-primary-600 transition-colors">
        {{ material.title }}
      </h3>

      <!-- Subject -->
      <p v-if="material.subject" class="text-xs text-text-muted mb-3 flex items-center gap-1">
        <BookOpen :size="12" stroke-width="1.75" />
        {{ material.subject.name }}
      </p>

      <!-- Footer: author + rating + date -->
      <div class="flex items-center justify-between pt-3 border-t border-surface-100">
        <div class="flex items-center gap-1.5 text-xs text-text-muted">
          <div class="w-5 h-5 rounded-full bg-primary-100 flex items-center justify-center text-primary-700 font-bold text-[10px]">
            {{ material.user?.name?.charAt(0) }}
          </div>
          <span class="truncate max-w-[80px]">{{ material.user?.name }}</span>
        </div>

        <div class="flex items-center gap-3">
          <span class="flex items-center gap-1 text-xs font-medium" :class="material.ratingScore >= 0 ? 'text-emerald-600' : 'text-red-500'">
            <ThumbsUp :size="11" stroke-width="2" />
            {{ material.ratingScore }}
          </span>
          <span class="text-xs text-text-light">{{ formatDate(material.createdAt) }}</span>
        </div>
      </div>
    </div>
  </RouterLink>
</template>

<script setup>
import { computed } from 'vue'
import { FileText, Image, Archive, File, BookOpen, ThumbsUp } from 'lucide-vue-next'

const props = defineProps({
  material: { type: Object, required: true },
})

const primaryFile = computed(() => props.material.files?.[0])

const typeMap = {
  PDF:  { icon: FileText, bg: 'bg-red-500',    badgeClass: 'badge-orange', color: 'bg-red-500' },
  DOCX: { icon: FileText, bg: 'bg-blue-500',   badgeClass: 'badge-blue',  color: 'bg-blue-500' },
  DOC:  { icon: FileText, bg: 'bg-blue-500',   badgeClass: 'badge-blue',  color: 'bg-blue-500' },
  PNG:  { icon: Image,    bg: 'bg-purple-500', badgeClass: 'badge bg-purple-100 text-purple-700', color: 'bg-purple-500' },
  JPG:  { icon: Image,    bg: 'bg-purple-500', badgeClass: 'badge bg-purple-100 text-purple-700', color: 'bg-purple-500' },
  ZIP:  { icon: Archive,  bg: 'bg-yellow-500', badgeClass: 'badge bg-yellow-100 text-yellow-700', color: 'bg-yellow-500' },
  RAR:  { icon: Archive,  bg: 'bg-yellow-500', badgeClass: 'badge bg-yellow-100 text-yellow-700', color: 'bg-yellow-500' },
}

const currentType = computed(() => typeMap[primaryFile.value?.fileType] ?? { icon: File, bg: 'bg-slate-500', badgeClass: 'badge-gray', color: 'bg-slate-500' })
const typeIcon    = computed(() => currentType.value.icon)
const typeIconBg  = computed(() => currentType.value.bg)
const typeBadge   = computed(() => currentType.value.badgeClass)
const typeColor   = computed(() => currentType.value.color)

function formatDate(d) {
  return new Date(d).toLocaleDateString('uk-UA', { day: '2-digit', month: 'short' })
}
</script>
