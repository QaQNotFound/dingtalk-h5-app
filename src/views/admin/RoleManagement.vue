<script setup>
import { ref, onMounted, inject } from 'vue';
import adminApi from '@/services/admin.js';
import { showToast } from '@/services/appState';

const users = ref([]);
const currentUser = inject('currentUser'); 

onMounted(fetchUsers);

function fetchUsers() {
  adminApi.getUsers().then(data => { if (Array.isArray(data)) users.value = data; });
}
function setRole(user) {
  adminApi.setRole(currentUser.value.userId, user.user_id, user.role)
    .then(data => { if (data.success) showToast('角色更新成功！', 'success'); else fetchUsers(); })
    .catch(fetchUsers);
}
</script>
<template>
    <table>
      <thead><tr><th>用户姓名</th><th>UserID</th><th>角色</th></tr></thead>
      <tbody>
        <tr v-for="u in users" :key="u.user_id">
          <td>{{ u.user_name }}</td><td>{{ u.user_id }}</td>
          <td>
            <select v-model="u.role" @change="setRole(u)">
              <option value="admin">管理员</option><option value="recipient">普通用户</option>
            </select>
          </td>
        </tr>
      </tbody>
    </table>
</template>
<style scoped> /* 将 admin.html 的 table 样式复制到这里 */ 
    table { width: 100%; border-collapse: collapse; margin-top: 20px; table-layout: auto; }
    th, td { border: 1px solid #ddd; padding: 10px; text-align: left; font-size: 14px; word-break: break-word; white-space: nowrap; }
    th { background-color: #f8f8f8; font-weight: bold; }
    select { padding: 5px; border-radius: 4px; border: 1px solid #ccc; width: 100%; }
</style>