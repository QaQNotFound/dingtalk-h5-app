<script setup>
// 定义这个组件可以接收哪些“属性”（props）
defineProps({
  show: Boolean,
  message: String,
  type: {
    type: String,
    default: 'success' // 默认为成功样式
  }
});
</script>

<template>
  <transition name="toast-fade">
    <div v-if="show" class="toast" :class="'toast-' + type">
      {{ message }}
    </div>
  </transition>
</template>

<style scoped>
/* 这里的样式是从我们之前 App.vue 的全局样式中抽离出来的 */
.toast {
  position: fixed;
  top: 40px; /* 稍微往下一点，避免遮挡顶部 */
  left: 50%;
  transform: translateX(-50%);
  padding: 10px 25px;
  border-radius: 6px;
  color: #fff;
  font-size: 14px;
  z-index: 9999;
  box-shadow: 0 4px 12px rgba(0,0,0,0.15);
  white-space: nowrap; /* 防止文字换行 */
}
.toast-success {
  background-color: #34c759;
}
.toast-error {
  background-color: #ff3b30;
}

/* 定义进入和离开的动画 */
.toast-fade-enter-active,
.toast-fade-leave-active {
  transition: opacity 0.3s ease, transform 0.3s ease;
}
.toast-fade-enter-from,
.toast-fade-leave-to {
  opacity: 0;
  transform: translate(-50%, -20px);
}
</style>