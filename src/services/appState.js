// src/services/appState.js
import { reactive } from 'vue';

// 全局应用状态
export const appState = reactive({
  isLoading: true,
});

// 全局 Toast 状态和逻辑 (与您原版完全一致)
export const toastState = reactive({
  show: false,
  message: '',
  type: 'success',
});
let timeoutId = null;
export function showToast(message, type = 'success', duration = 3000) {
  if (timeoutId) clearTimeout(timeoutId);
  toastState.message = message;
  toastState.type = type;
  toastState.show = true;
  if (duration > 0) {
    timeoutId = setTimeout(() => {
      toastState.show = false;
      timeoutId = null;
    }, duration);
  }
}