import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '../stores/auth'

const routes = [
  { path: '/', component: () => import('../views/HomeView.vue'), meta: { title: 'STUDEX — Головна' } },
  { path: '/discover', component: () => import('../views/DiscoverView.vue'), meta: { title: 'STUDEX — Каталог' } },
  { path: '/materials/:id', component: () => import('../views/MaterialView.vue'), meta: { title: 'STUDEX — Матеріал' } },
  { path: '/profile', component: () => import('../views/ProfileView.vue'), meta: { requiresAuth: true, title: 'STUDEX — Профіль' } },
  { path: '/users/:id', component: () => import('../views/UserPublicView.vue'), meta: { title: 'STUDEX — Автор' } },
  { path: '/login', component: () => import('../views/LoginView.vue'), meta: { guestOnly: true, title: 'STUDEX — Вхід' } },
  { path: '/register', component: () => import('../views/RegisterView.vue'), meta: { guestOnly: true, title: 'STUDEX — Реєстрація' } },
  { path: '/admin', component: () => import('../views/AdminView.vue'), meta: { requiresAdmin: true, title: 'STUDEX — Адмін панель' } },
  { path: '/:pathMatch(.*)*', component: () => import('../views/NotFoundView.vue') },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior: () => ({ top: 0 }),
})

router.beforeEach((to) => {
  const auth = useAuthStore()

  if (to.meta.title) document.title = to.meta.title

  if (to.meta.requiresAuth && !auth.isLoggedIn) return '/login'
  if (to.meta.requiresAdmin && auth.user?.role !== 'admin') return '/'
  if (to.meta.guestOnly && auth.isLoggedIn) return '/profile'
})

export default router
