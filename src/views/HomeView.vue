<script setup>
// 此页面作为初始加载屏，所有跳转逻辑已统一由 App.vue 处理，此处无需脚本。
</script>

<template>
  <div class="loading-container">
    <h2>智能样品管理</h2>
    <p>正在验证您的身份并进入系统...</p>
  </div>
</template>

<style scoped>
.loading-container {
  text-align: center;
  padding: 80px 20px;
  color: #888;
}
.loading-container h2 {
    font-size: 22px;
    margin: 0;
    color: #333;
}
.loading-container p {
    margin-top: 10px;
}
</style>