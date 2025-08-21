<script setup>
import { ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { user } from '../services/user.js';
import { showToast } from '../services/appState.js';

const route = useRoute();
const router = useRouter();
const taskId = route.params.id;
const isProcessing = ref(false);

// 跳转到样品详情页
function goToSampleDetail() {
  router.push({ name: 'sample-detail', params: { id: taskId } });
}

// 将快递标记为“其他快递”并完成任务
function completeAsOtherExpress() {
  if (isProcessing.value) return;
  isProcessing.value = true;

  // 假设后端有一个接口专门处理这种情况
  fetch('/api/samples/classify_as_other', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      taskId: taskId,
      userId: user.userId
    })
  })
  .then(res => res.json())
  .then(data => {
    if (data.success) {
      showToast('操作成功，该快递已归档', 'success');
      // 操作成功后返回任务列表
      router.replace({ name: 'my-tasks' });
    } else {
      showToast('操作失败: ' + (data.error || '未知错误'), 'error');
    }
  })
  .catch(err => {
    showToast('网络请求失败', 'error');
  })
  .finally(() => {
    isProcessing.value = false;
  });
}
</script>

<template>
  <div class="selection-container">
    <div class="welcome-header">
      <h2>请确认收到的物品类型</h2>
      <p>这有助于我们进行正确的流程处理。</p>
    </div>

    <div class="selection-actions">
      <button @click="goToSampleDetail" class="action-btn sample-btn" :disabled="isProcessing">
        <span class="icon">🔬</span>
        <span class="text">这是样品</span>
        <span class="subtext">需要补充详细信息</span>
      </button>
      
      <button @click="completeAsOtherExpress" class="action-btn other-btn" :disabled="isProcessing">
        <span class="icon">📦</span>
        <span class="text">{{ isProcessing ? '处理中...' : '其他快递' }}</span>
        <span class="subtext">无需登记，直接完成</span>
      </button>
    </div>
  </div>
</template>

<style scoped>
.selection-container {
  padding: 20px;
  text-align: center;
}
.welcome-header p {
  color: #666;
}
.selection-actions {
  margin-top: 40px;
  display: flex;
  flex-direction: column;
  gap: 20px;
}
.action-btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 25px 20px;
  border-radius: 8px;
  border: 1px solid #ddd;
  background-color: #f9f9f9;
  cursor: pointer;
  transition: all 0.2s ease;
  font-family: inherit;
}
.action-btn:hover {
  border-color: #007aff;
  box-shadow: 0 4px 12px rgba(0, 122, 255, 0.1);
  transform: translateY(-2px);
}
.action-btn:disabled {
    background-color: #e9e9e9;
    cursor: not-allowed;
}
.action-btn .icon {
  font-size: 36px;
  margin-bottom: 10px;
}
.action-btn .text {
  font-size: 18px;
  font-weight: bold;
  color: #333;
}
.action-btn .subtext {
  font-size: 14px;
  color: #888;
  margin-top: 5px;
}
.sample-btn {
  border-color: #34c759;
  background-color: #f0fff4;
}
.sample-btn:hover {
    border-color: #2b9e49;
}
.other-btn {
  border-color: #ff9500;
  background-color: #fff8f0;
}
.other-btn:hover {
    border-color: #d17b00;
}
</style>