import { reactive } from 'vue';

// 创建一个全局响应式对象来存储 Toast 的状态
export const toastState = reactive({
  show: false,
  message: '',
  type: 'success',
});

let timeoutId = null; // 用来管理定时器

/**
 * 显示 Toast 提示
 * @param {string} message - 要显示的消息
 * @param {string} [type='success'] - 提示类型 ('success' 或 'error')
 * @param {number} [duration=3000] - 显示时长（毫秒）
 */
export function showToast(message, type = 'success', duration = 3000) {
  // 如果上一个提示还在，先清除
  if (timeoutId) {
    clearTimeout(timeoutId);
  }

  // 更新 Toast 的状态
  toastState.message = message;
  toastState.type = type;
  toastState.show = true;

  // 设置一个定时器，在指定时间后自动隐藏 Toast
  if (duration > 0) {
    timeoutId = setTimeout(() => {
      toastState.show = false;
      timeoutId = null;
    }, duration);
  }
}