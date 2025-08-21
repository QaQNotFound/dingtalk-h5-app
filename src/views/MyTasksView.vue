<script setup>
import { ref, onMounted, computed } from 'vue';
import { useRouter } from 'vue-router';
import { user } from '../services/user.js';
import { showToast } from '../services/appState.js';

const router = useRouter();
const myTasks = ref([]);
const myCompletedTasks = ref([]);
const activeTab = ref('pending');
const isCreatingTask = ref(false);
const userName = computed(() => user.userName);

function fetchMyTasks() {
  fetch(`/api/samples/mytasks?userId=${user.userId}`)
    .then(res => res.json())
    .then(tasks => { myTasks.value = tasks; })
    .catch(err => { showToast('刷新待办列表失败', 'error'); });
}

function fetchMyCompletedTasks() {
  fetch(`/api/samples/my_completed_tasks?userId=${user.userId}`)
    .then(res => res.json())
    .then(tasks => { myCompletedTasks.value = tasks; })
    .catch(err => { showToast('获取已完成列表失败', 'error'); });
}

onMounted(() => {
  fetchMyTasks();
  fetchMyCompletedTasks();
});

function viewTaskDetail(task) {
  // ▼▼▼ 【核心修改】跳转到新的类型选择页 ▼▼▼
  router.push({ name: 'express-type-selection', params: { id: task.id } });
}

// ▼▼▼ [新增] 点击已完成列表里的任务，应该仍然是去详情页修改 ▼▼▼
function editCompletedTask(task) {
    router.push({ name: 'sample-detail', params: { id: task.id } });
}

function createNewSampleTask() {
  if (isCreatingTask.value) return;
  isCreatingTask.value = true;
  fetch('/api/samples/create_new', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ userId: user.userId, userName: user.userName })
  })
  .then(res => res.json())
  .then(data => {
    if (data.success) {
      showToast('新样品创建成功，请填写详情', 'success');
      // 创建新样品后，直接跳转到详情页，因为这必然是样品
      router.push({ name: 'sample-detail', params: { id: data.new_task_id } });
    } else {
      showToast('创建失败: ' + data.error, 'error');
    }
  })
  .catch(err => {
    showToast('网络请求失败', 'error');
  })
  .finally(() => {
    isCreatingTask.value = false;
  });
}
</script>

<template>
  <div class="welcome-header">
    <h2>我的待办</h2>
  </div>

  <div class="task-list">
    <div class="proactive-action-bar">
      <button class="btn" @click="createNewSampleTask" :disabled="isCreatingTask">
        {{ isCreatingTask ? '正在创建...' : '主动登记样品' }}
      </button>
    </div>

    <div class="tabs">
      <button class="tab-button" :class="{ active: activeTab === 'pending' }" @click="activeTab = 'pending'">
        待处理 ({{ myTasks.length }})
      </button>
      <button class="tab-button" :class="{ active: activeTab === 'completed' }" @click="activeTab = 'completed'">
        已完成
      </button>
    </div>

    <div v-if="activeTab === 'pending'">
      <div v-if="myTasks.length > 0">
        <p>您好, {{ userName }}。以下是等待您处理的快递：</p>
        <div v-for="task in myTasks" :key="task.id" class="task-item">
          <div class="task-info">
            <span class="initiator">来自: {{ task.initiator_name || '未知' }}</span>
            <span class="tracking-number">快递单号: {{ task.tracking_number || '未填写' }}</span>
            <span>登记时间: {{ new Date(task.created_at * 1000).toLocaleString() }}</span>
          </div>
          <div class="task-actions">
            <button @click="viewTaskDetail(task)">处理</button>
          </div>
        </div>
      </div>
      <div v-else class="loading-text">
        <p>您当前没有待处理的快递。</p>
      </div>
    </div>

    <div v-if="activeTab === 'completed'">
      <div v-if="myCompletedTasks.length > 0">
        <p>以下是您已处理完成的记录，点击可进行修改：</p>
        <div v-for="task in myCompletedTasks" :key="task.id" class="task-item">
          <div class="task-info">
            <span class="initiator">{{ task.express_type === '其他快递' ? '类型: 其他快递' : '样品: ' + (task.sample_name || '未命名') }}</span>
            <span class="tracking-number">快递单号: {{ task.tracking_number || '未填写' }}</span>
            <span>处理时间: {{ new Date(task.completed_at * 1000).toLocaleString() }}</span>
          </div>
          <div class="task-actions" v-if="task.express_type !== '其他快递'">
            <button @click="editCompletedTask(task)">修改</button>
          </div>
        </div>
      </div>
      <div v-else class="loading-text">
        <p>您还没有已完成的记录。</p>
      </div>
    </div>
  </div>
  </template>

<style scoped>
        .task-list .task-item { display: flex; justify-content: space-between; align-items: center; padding: 15px; border: 1px solid #eee; border-radius: 6px; margin-bottom: 10px; }
        .task-list .task-info { display: flex; flex-direction: column; gap: 5px; }
        .task-list .task-info span { display: block; color: #666; font-size: 14px; }
        .task-list .task-info .initiator { font-weight: bold; color: #333; }
        .task-list .task-info .tracking-number { font-size: 13px; color: #888; }
        .task-list .task-actions button { padding: 8px 16px; background-color: #007aff; color: white; border: none; border-radius: 4px; cursor: pointer; }
        .proactive-action-bar { margin-bottom: 20px; padding-bottom: 20px; border-bottom: 1px solid #eee; text-align: center; }
        .proactive-action-bar .btn { width: 100%; font-size: 16px; background-color: #007aff; color: white; border: none; }
        .proactive-action-bar .btn:disabled { background-color: #c7c7cc; cursor: not-allowed; }
        .tabs { display: flex; border-bottom: 1px solid #eee; margin-bottom: 20px; }
        .tab-button { padding: 10px 15px; cursor: pointer; border: none; background: none; font-size: 16px; color: #555; margin-bottom: -1px; }
        .tab-button.active { color: #007aff; border-bottom: 2px solid #007aff; font-weight: bold; }
</style>