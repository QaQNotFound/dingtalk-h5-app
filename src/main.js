// src/main.js

import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
// import './assets/main.css' // <-- 删除这一行

const app = createApp(App)

app.use(router)

app.mount('#app')
