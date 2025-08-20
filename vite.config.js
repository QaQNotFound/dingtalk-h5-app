import { fileURLToPath, URL } from 'node:url'

import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    vue(),
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url))
    }
  },
  server: {
    // ▼▼▼ 在这里添加 allowedHosts ▼▼▼
    host: true, // 允许通过IP地址访问
    allowedHosts: ['.ngrok-free.app'], // 允许所有localtunnel的域名
    // ▲▲▲ 添加结束 ▲▲▲
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true,
      }
    }
  }
})