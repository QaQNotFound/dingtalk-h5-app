import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import FrontDeskBatchView from '../views/FrontDeskBatchView.vue'
import MyTasksView from '../views/MyTasksView.vue'
import SampleDetailView from '../views/SampleDetailView.vue'
// ▼▼▼ 之前就是缺少了下面这一行 ▼▼▼
import AllDoneView from '../views/AllDoneView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: HomeView
    },
    {
      path: '/batch-register',
      name: 'front-desk-batch',
      component: FrontDeskBatchView
    },
    {
      path: '/my-tasks',
      name: 'my-tasks',
      component: MyTasksView
    },
    {
      path: '/sample/:id',
      name: 'sample-detail',
      component: SampleDetailView
    },
    {
      path: '/done',
      name: 'all-done',
      component: AllDoneView // 这里用到了 AllDoneView，所以上面必须 import
    }
  ]
})

export default router