<script setup>
import { ref, onMounted, onUnmounted } from 'vue';

const countdown = ref(3);
let timer = null;

onMounted(() => {
  timer = setInterval(() => {
    countdown.value--;
    if (countdown.value <= 0) {
      clearInterval(timer);
      if (window.dd) {
        window.dd.biz.navigation.close();
      }
    }
  }, 1000);
});

onUnmounted(() => {
  if (timer) clearInterval(timer);
});
</script>

<template>
  <div class="all-done-page">
    <div class="icon">✅</div>
    <h2>太棒了！</h2>
    <p>您已处理完所有待办样品。</p>
    <p>本页面将在 {{ countdown }} 秒后自动关闭...</p>
  </div>
  </template>
<style scoped>
        .all-done-page { text-align: center; padding: 60px 20px; }
        .all-done-page .icon { font-size: 60px; color: #34c759; }
        .all-done-page h2 { font-size: 24px; color: #333; margin-top: 20px; }
        .all-done-page p { color: #888; }
</style>