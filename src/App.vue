<script setup>
import { RouterView, useRouter } from 'vue-router';
import { onMounted } from 'vue';
import { configDingTalkJSAPI } from './services/dingtalk.js';
import { user, login } from './services/user.js';
import { appState, toastState, showToast } from './services/appState.js';

const router = useRouter();

// 应用初始化总流程 (严格按照您原始脚本的正确逻辑)
onMounted(() => {
  appState.isLoading = true;
  const currentUrl = window.location.href.split('#')[0];

  // 1. 先从后端获取 JSAPI 配置信息 (这里面包含了 corpId)
  fetch('/api/get_jsapi_config', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ url: currentUrl })
  })
  .then(res => res.json())
  .then(config => {
    if (!config.corpId) throw new Error("从后端获取配置失败");

    // 2. 将 corpId 保存到全局
    user.corpId = config.corpId;

    // 3. 使用获取到的配置进行 JSAPI 鉴权
    return configDingTalkJSAPI(config);
  })
  .then(() => {
    // 4. 鉴权成功后，执行登录
    return login();
  })
  .then(() => {
    // 5. 登录成功后，获取用户权限和任务列表
    const permPromise = fetch(`/api/check_permission?userId=${user.userId}`).then(res => res.json());
    const tasksPromise = fetch(`/api/samples/mytasks?userId=${user.userId}`).then(res => res.json());
    return Promise.all([permPromise, tasksPromise]);
  })
  .then(([permissionResult, tasksResult]) => {
    // 6. 根据结果，决定最终跳转到哪个页面
    user.userRole = permissionResult.role || 'recipient';
    const hasFrontDeskAccess = user.userRole === 'front_desk' || user.userRole === 'admin';

    if (tasksResult && tasksResult.length > 0) {
      router.replace({ name: 'my-tasks' });
    } else if (hasFrontDeskAccess) {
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
});
</script>

<template>
  <div v-if="toastState.show" class="toast" :class="'toast-' + toastState.type">{{ toastState.message }}</div>
  <div v-if="appState.isLoading" class="loading-text">正在加载应用，请稍候...</div>
  <RouterView v-else />
</template>

<style>
[v-cloak] {
    display: none;
}
body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif; padding: 15px; background-color: #f6f6f6; }
#app { max-width: 800px; margin: 0 auto; background-color: #fff; padding: 20px; border-radius: 8px; box-shadow: 0 2px 8px rgba(0,0,0,0.1); }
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
