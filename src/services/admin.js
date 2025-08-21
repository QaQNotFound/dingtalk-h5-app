import axios from 'axios';
import { showToast } from '@/services/appState';

// 为后台创建一个独立的axios实例
const adminApiClient = axios.create({
  baseURL: '/api/admin', // 所有后台请求都以此为前缀
  timeout: 15000,
});

// 统一的错误处理拦截器
adminApiClient.interceptors.response.use(
  response => response.data,
  error => {
    const errorMessage = error.response?.data?.error || error.message || '网络错误';
    showToast(errorMessage, 'error');
    // 如果是401或403（未授权），可以在这里处理会话过期逻辑
    if (error.response?.status === 401 || error.response?.status === 403) {
        console.error("会话过期或无权限，请重新从钉钉后台进入。");
    }
    return Promise.reject(error);
  }
);

export default {
  // 认证流程
  checkSession() {
    return adminApiClient.get('/me');
  },
  loginWithCode(code) {
    return adminApiClient.post('/login', { code });
  },
  logout() {
    return adminApiClient.get('/logout');
  },

  // 角色管理
  getUsers() {
    return adminApiClient.get('/users');
  },
  setRole(adminId, targetUserId, newRole) {
    return adminApiClient.post('/set_role', { adminId, targetUserId, newRole });
  },

  // 数据看板
  getAllSamples() {
    return adminApiClient.get('/all_samples');
  },
  sendReminder(taskId) {
    return adminApiClient.post('/send_reminder', { taskId });
  },
  saveFinancialDetails(taskId, details) {
    return adminApiClient.post(`/sample/${taskId}/financial_details`, details);
  },
};