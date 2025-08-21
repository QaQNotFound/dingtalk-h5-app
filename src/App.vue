<script setup>
import { RouterView, useRoute } from 'vue-router';
import { onMounted, computed } from 'vue';
import { configDingTalkJSAPI } from './services/dingtalk.js';
import { user, login } from './services/user.js';
import { appState, toastState, showToast } from './services/appState.js';

const route = useRoute();

// 创建一个计算属性，根据当前路由动态返回不同的class
const appLayoutClass = computed(() => {
  if (route.path.startsWith('/admin')) {
    return 'layout-admin'; // 如果是后台页面，应用 'layout-admin' class
  }
  return 'layout-mobile'; // 否则，应用 'layout-mobile' class
});

// 应用初始化总流程
onMounted(() => {
  const currentPath = route.path;

  // 如果当前路径不是后台管理页面，才执行前台应用的初始化逻辑
  if (!currentPath.startsWith('/admin')) {
    if (window.dd && window.dd.env.platform !== 'notInDingTalk') {
      // 在钉钉环境内，执行完整的初始化流程
      appState.isLoading = true;
      const currentUrl = window.location.href.split('#')[0];

      fetch('/api/get_jsapi_config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: currentUrl })
      })
      .then(res => res.json())
      .then(config => {
        if (!config.corpId) throw new Error("从后端获取配置失败");
        user.corpId = config.corpId;
        return configDingTalkJSAPI(config);
      })
      .then(() => login())
      .then(() => fetch(`/api/check_permission?userId=${user.userId}`))
      .then(res => res.json())
      .then(permissionResult => {
          user.userRole = permissionResult.role || 'recipient';
          if (user.userRole === 'front_desk' || user.userRole === 'admin') {
              router.replace({ name: 'front-desk-batch' });
          } else {
              router.replace({ name: 'my-tasks' });
          }
      })
      .catch(err => {
        console.error("初始化应用失败:", err);
        showToast('初始化应用失败，请检查后端或刷新', 'error');
      })
      .finally(() => {
        appState.isLoading = false;
      });

    } else {
      // 在普通浏览器中，直接跳过钉钉相关所有逻辑，不显示任何提示
      console.warn("非钉钉环境，已跳过 JSAPI 初始化。");
      appState.isLoading = false;
    }
  }
});
</script>

<template>
  <!-- 将根div的id从'app'改为class，并动态绑定我们计算出的class -->
  <div :class="appLayoutClass">
    <div v-if="toastState.show" class="toast" :class="'toast-' + toastState.type">{{ toastState.message }}</div>
    <div v-if="appState.isLoading" class="loading-text">正在加载应用，请稍候...</div>
    <RouterView v-else />
  </div>
</template>

<style>
/* 全局基础样式 */
body { 
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif; 
  margin: 0;
  padding: 15px; 
  background-color: #f6f6f6; 
}

/* 移动端（前台）布局样式 */
.layout-mobile { 
  max-width: 800px; 
  margin: 0 auto; 
  background-color: #fff; 
  padding: 20px; 
  border-radius: 8px; 
  box-shadow: 0 2px 8px rgba(0,0,0,0.1); 
}

/* PC端（后台）布局样式 */
.layout-admin {
  max-width: 1400px; /* PC端使用更宽的布局 */
  margin: 0 auto;
  min-height: 600px; /* 保持最小高度，看起来更稳定 */
}

/* Toast 和其他通用组件样式 */
.toast { position: fixed; top: 20px; left: 50%; transform: translateX(-50%); padding: 10px 20px; border-radius: 6px; color: #fff; font-size: 14px; z-index: 9999; box-shadow: 0 4px 12px rgba(0,0,0,0.15); animation: toast-fade-in 0.3s ease-out; }
.toast-success { background-color: #34c759; }
.toast-error { background-color: #ff3b30; }
@keyframes toast-fade-in { from { opacity: 0; transform: translate(-50%, -20px); } to { opacity: 1; transform: translate(-50%, 0); } }

.welcome-header { text-align: center; margin-bottom: 25px; }
.welcome-header h2 { font-size: 22px; margin: 0; color: #333; }
.welcome-header p { color: #888; margin-top: 5px; }

.form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 15px 20px; }
.form-group { margin-bottom: 0; }
.form-group label { display: block; margin-bottom: 5px; font-weight: bold; color: #555; font-size: 14px; }
.form-group input, .form-group select, .form-group textarea { width: 100%; padding: 10px; border: 1px solid #ddd; border-radius: 4px; box-sizing: border-box; font-size: 14px; }
.input-with-icon { position: relative; }
.input-with-icon input { padding-right: 40px !important; }
.scan-icon { position: absolute; right: 10px; top: 50%; transform: translateY(-50%); width: 22px; height: 22px; cursor: pointer; color: #555; }
.submit-btn { width: 100%; padding: 12px; background-color: #007aff; color: white; border: none; border-radius: 4px; font-size: 16px; cursor: pointer; font-weight: bold; margin-top: 10px; grid-column: 1 / -1; }
.submit-btn:disabled { background-color: #c7c7cc; cursor: not-allowed; }
.form-group input[readonly] { background-color: #f0f0f0; cursor: pointer; }
.form-group.full-width { grid-column: 1 / -1; }
.loading-text { text-align: center; padding: 40px 0; color: #888; }
</style>
