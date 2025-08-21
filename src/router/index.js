import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import FrontDeskBatchView from '../views/FrontDeskBatchView.vue'
import MyTasksView from '../views/MyTasksView.vue'
import SampleDetailView from '../views/SampleDetailView.vue'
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
    // ▼▼▼ 【新增路由】为新页面添加路由规则 ▼▼▼
    {
      path: '/express-type/:id',
      name: 'express-type-selection',
      // 懒加载组件
      component: () => import('../views/ExpressTypeSelectionView.vue'),
      props: true // 将路由参数:id作为props传递给组件
    },
    {
      path: '/sample/:id',
      name: 'sample-detail',
      component: SampleDetailView,
      props: true
    },
    {
      path: '/done',
      name: 'all-done',
      component: AllDoneView
    }
  ]
})

export default router