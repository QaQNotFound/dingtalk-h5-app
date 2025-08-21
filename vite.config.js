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
    host: true,
    allowedHosts: ['.ngrok-free.app'], // 如果您使用ngrok，可以保留这个
    proxy: {
      // 规则1：代理所有 /api 的请求到后端
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true,
      },
      // ▼▼▼ 【核心修改】新增规则2：代理所有 /uploads 的请求到后端 ▼▼▼
      '/uploads': {
        target: 'http://localhost:5000',
        changeOrigin: true,
      }
    }
  }
})
