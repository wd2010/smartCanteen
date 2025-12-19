import { createRouter, createWebHistory } from 'vue-router'

const routes = [
  { path: '/dishAI', name: 'DishAI', component: () => import('../views/dishAI.vue') },
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
})

export default router