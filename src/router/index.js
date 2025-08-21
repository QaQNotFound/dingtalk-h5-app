import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import FrontDeskBatchView from '../views/FrontDeskBatchView.vue'
import MyTasksView from '../views/MyTasksView.vue'
import SampleDetailView from '../views/SampleDetailView.vue'
import AllDoneView from '../views/AllDoneView.vue'
import AdminView from '../views/AdminView.vue' // 导入后台主视图

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    // ... 前台应用的路由保持不变
    { path: '/', name: 'home', component: HomeView },
    { path: '/batch-register', name: 'front-desk-batch', component: FrontDeskBatchView },
    { path: '/my-tasks', name: 'my-tasks', component: MyTasksView },
    { path: '/express-type/:id', name: 'express-type-selection', component: () => import('../views/ExpressTypeSelectionView.vue'), props: true },
    { path: '/sample/:id', name: 'sample-detail', component: SampleDetailView, props: true },
    { path: '/done', name: 'all-done', component: AllDoneView },
    
    // ▼▼▼ 【新增】为后台管理添加路由 ▼▼▼
    {
      path: '/admin',
      name: 'admin',
      component: AdminView
    }
  ]
})

export default router