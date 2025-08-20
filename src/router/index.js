import { createRouter, createWebHistory } from 'vue-router'
import FrontDeskBatchView from '../views/FrontDeskBatchView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'front-desk-batch',
      component: FrontDeskBatchView,
    },
  ],
})

export default router
