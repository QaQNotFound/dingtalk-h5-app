<script setup>
import { watch } from 'vue';
import { useRouter } from 'vue-router';
import { user } from '../services/user.js';

const router = useRouter();

// 定义跳转逻辑
function navigateToCorrectView() {
  if (user.role === 'admin' || user.role === 'front_desk') {
    // 如果是管理员或前台，跳转到批量签收页
    router.replace({ name: 'front-desk-batch' });
  } else {
    // 否则，都跳转到“我的待办”页
    router.replace({ name: 'my-tasks' });
  }
}

// 使用 watch 侦听 user.role 的变化
watch(() => user.role, (newRole) => {
  if (newRole) { // 一旦 role 有了值
    navigateToCorrectView();
  }
});

// 如果用户刷新页面时已经登录，也执行一次跳转
if (user.isLoggedIn && user.role) {
  navigateToCorrectView();
}
</script>

<template>
  <div class="loading-text">
    <h2>智能样品管理</h2>
    <p>正在验证您的身份并进入系统...</p>
  </div>
</template>