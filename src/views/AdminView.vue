<script setup>
import { ref, onMounted, provide } from 'vue';
import { useRoute } from 'vue-router';
import adminApi from '@/services/admin.js';
import RoleManagement from './admin/RoleManagement.vue';
import DataDashboard from './admin/DataDashboard.vue';

const route = useRoute();
const isLoading = ref(true);
const statusMessage = ref('正在初始化...');
const user = ref({ isLoggedIn: false, userName: '', userId: '' });
const errorDetails = ref(null);
const currentTab = ref('data');

provide('currentUser', user); // 向子组件提供用户信息

onMounted(() => {
  const code = route.query.code;
  if (code) {
    // 步骤3: 发现URL中有code，执行登录
    loginWithCode(code);
  } else {
    // 如果URL中没有code，检查本地是否已有session
    checkSession();
  }
});

function checkSession() {
  statusMessage.value = '正在检查登录会话...';
  adminApi.checkSession()
    .then(data => {
      if (data.isLoggedIn) {
        user.value = data;
      } else {
        statusMessage.value = '您尚未登录，请从钉钉后台管理入口进入。';
      }
    })
    .catch(() => statusMessage.value = '检查会话失败，请检查后端服务。')
    .finally(() => isLoading.value = false);
}

function loginWithCode(code) {
  statusMessage.value = '授权码已获取，正在提交后端验证...';
  adminApi.loginWithCode(code)
    .then(data => {
      if (data.success) {
        // 步骤6: 登录成功
        user.value = { isLoggedIn: true, userName: data.userName, userId: data.userId };
        window.history.replaceState({}, document.title, "/admin"); // 清除URL中的code
      } else {
        statusMessage.value = '登录失败：' + data.error;
        if(data.details) errorDetails.value = JSON.stringify(data.details);
      }
    })
    .catch(() => statusMessage.value = '登录请求失败，请检查后端服务。')
    .finally(() => isLoading.value = false);
}

function logout() {
  adminApi.logout().then(() => {
    user.value.isLoggedIn = false;
    statusMessage.value = '您已退出登录。';
  });
}
</script>

<template>
  <div class="admin-container">
    <div v-if="isLoading" class="message-box">
      <h2>正在验证您的管理员身份...</h2>
      <p>{{ statusMessage }}</p>
    </div>

    <div v-else-if="!user.isLoggedIn" class="message-box">
      <h2>登录失败</h2>
      <p>{{ statusMessage }}</p>
      <div v-if="errorDetails" class="error-details"><strong>详细信息:</strong> {{ errorDetails }}</div>
    </div>

    <div v-else>
      <header class="header">
        <div><h1>智能样品管理 - 后台</h1><p>欢迎您, {{ user.userName }}</p></div>
        <button class="btn btn-secondary" @click="logout">退出登录</button>
      </header>
      <div class="tabs">
        <button class="tab-button" :class="{ active: currentTab === 'roles' }" @click="currentTab = 'roles'">角色管理</button>
        <button class="tab-button" :class="{ active: currentTab === 'data' }" @click="currentTab = 'data'">数据看板</button>
      </div>
      <main class="content">
        <RoleManagement v-if="currentTab === 'roles'" />
        <DataDashboard v-if="currentTab === 'data'" />
      </main>
    </div>
  </div>
</template>

<style scoped>
/* 将 admin.html 的通用布局样式复制到这里 */
.admin-container { max-width: 1400px; margin: 20px auto; background-color: #fff; border-radius: 8px; box-shadow: 0 2px 8px rgba(0,0,0,0.1); min-height: 600px; }
.header { padding: 20px; border-bottom: 1px solid #eee; display: flex; justify-content: space-between; align-items: center; }
.tabs { display: flex; border-bottom: 1px solid #eee; }
.tab-button { padding: 15px 20px; cursor: pointer; border: none; background: none; font-size: 16px; }
.tab-button.active { color: #007aff; border-bottom: 2px solid #007aff; font-weight: bold; }
.content { padding: 20px; }
.message-box { text-align: center; padding: 50px; }
.btn { padding: 8px 16px; border-radius: 4px; cursor: pointer; }
.btn-secondary { background-color: #f0f0f0; border: 1px solid #ccc; }
</style>