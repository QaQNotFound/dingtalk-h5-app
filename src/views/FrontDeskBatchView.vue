<script setup>
import { ref, onMounted } from 'vue';
import { configDingTalkJSAPI } from '../services/dingtalk.js';
import { user } from '../services/user.js'; 

// --- 数据定义 ---
const isSubmitting = ref(false);
const sampleList = ref([
  { recipient: '', recipientUserId: '', trackingNumber: '', expressType: '样品' }
]);
const corpId = ref('');

onMounted(() => {
    // 页面加载后，立即进行JSAPI鉴权以获取corpId，供选人组件使用
    configDingTalkJSAPI().then(resultCorpId => {
        corpId.value = resultCorpId;
    }).catch(err => console.error("页面JSAPI鉴权失败", err));
});

// --- 方法定义 ---

function addRow() {
  sampleList.value.push({ recipient: '', recipientUserId: '', trackingNumber: '', expressType: '样品' });
}

function removeRow(index) {
  if (sampleList.value.length > 1) {
    sampleList.value.splice(index, 1);
  }
}

function selectRecipient(index) {
  if (!window.dd || !corpId.value) {
    alert('钉钉环境未准备好，请稍后重试');
    return;
  }
  window.dd.biz.contact.complexPicker({
    title: "选择样品接收人",
    corpId: corpId.value,
    multiple: false,
    maxUsers: 1,
    onSuccess: (res) => {
      if (res.users && res.users.length > 0) {
        const user = res.users[0];
        sampleList.value[index].recipient = user.name;
        sampleList.value[index].recipientUserId = user.emplId;
      }
    },
    onFail: (err) => {
      if (err.errorCode != -1) {
        alert('选择联系人失败: ' + JSON.stringify(err));
      }
    }
  });
}

function scanBarcodeForRow(index) {
  if (!window.dd) {
    alert('钉钉环境未准备好');
    return;
  }
  window.dd.biz.util.scan({
    type: 'barCode',
    onSuccess: (data) => {
      let scannedText = data.text || '';
      if (scannedText.length > 20) {
        scannedText = scannedText.substring(0, 20);
        alert('单号超长，已自动截取前20位');
      }
      sampleList.value[index].trackingNumber = scannedText;
    },
    onFail: (err) => {
      alert('扫码失败: ' + JSON.stringify(err));
    }
  });
}

async function submitForm() {
  if (isSubmitting.value) return;

  if (!user.isLoggedIn) {
    alert('用户未登录，无法提交！请刷新页面重试。');
    return;
  }

  // 校验数据
  for (const sample of sampleList.value) {
    if (!sample.recipientUserId) {
      alert('请为所有样品选择接收人！');
      return;
    }
    if (!sample.expressType) {
      alert('请为所有样品选择快递类型！');
      return;
    }
  }

  isSubmitting.value = true;

  const payload = { 
    sampleList: sampleList.value, 
    initiatorUserId: user.userId,
    initiatorUserName: user.userName
  };

  // ▼▼▼ 这里是补全的 fetch 部分 ▼▼▼
  try {
    const response = await fetch('/api/samples/batch_initiate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    const data = await response.json();

    if (data.success) {
      alert('提交成功！');
      // 提交成功后重置表单
      sampleList.value = [{ recipient: '', recipientUserId: '', trackingNumber: '', expressType: '样品' }];
    } else {
      alert('提交失败: ' + (data.message || data.error));
    }
  } catch (error) {
    console.error('网络请求失败:', error);
    alert('网络请求失败，请检查后端服务是否正常。');
  } finally {
    isSubmitting.value = false;
  }
  // ▲▲▲ fetch 部分结束 ▲▲▲
}
</script>

<template>
  <div class="welcome-header">
    <h2>样品批量签收登记</h2>
  </div>

  <form @submit.prevent="submitForm">
    <div v-for="(sample, index) in sampleList" :key="index" class="sample-item">
      <div class="sample-fields">
        <div class="form-group recipient-group">
          <label>样品接收人</label>
          <input type="text" v-model="sample.recipient" placeholder="点击选择接收人" @click="selectRecipient(index)" readonly>
        </div>
        <div class="form-group tracking-group">
          <label>快递单号</label>
          <div class="input-with-icon">
            <input type="text" v-model="sample.trackingNumber" placeholder="可手动输入或扫码" maxlength="20">
            <img src="/scan.png" class="scan-icon" @click="scanBarcodeForRow(index)" alt="扫码">
          </div>
        </div>
        <div class="form-group payment-group">
          <label>快递类型</label>
          <select v-model="sample.expressType" required>
            <option value="" disabled hidden>请选择类型</option>
            <option value="样品">样品</option>
            <option value="其他快递">其他快递</option>
          </select>
        </div>
      </div>
      <button type="button" @click="removeRow(index)" class="remove-btn"
              :style="{ visibility: index > 0 ? 'visible' : 'hidden' }">删除</button>
    </div>

    <div class="actions">
      <button type="button" @click="addRow" class="add-btn">+ 添加一行样品</button>
      <button type="submit" class="submit-btn" :disabled="isSubmitting">
        {{ isSubmitting ? '正在提交...' : '提交全部' }}
      </button>
    </div>
  </form>
</template>

<style scoped>
.sample-item { display: flex; align-items: center; gap: 10px; margin-bottom: 15px; padding: 15px; border: 1px solid #eee; border-radius: 6px; }
.sample-fields { flex-grow: 1; display: flex; gap: 10px; align-items: center; }
.form-group.recipient-group { flex: 1.8; min-width: 180px; }
.form-group.tracking-group { flex: 2; min-width: 200px; }
.form-group.payment-group { flex: 1; min-width: 100px;}
.remove-btn { padding: 8px 12px; background-color: #ff3b30; color: white; border: none; border-radius: 4px; cursor: pointer; height: 37px; flex-shrink: 0; }
.actions { display: flex; gap: 15px; margin-top: 20px; align-items: stretch; }
.actions .add-btn { flex-grow: 3; padding: 12px 20px; border: none; border-radius: 4px; font-size: 16px; cursor: pointer; font-weight: bold; background-color: #34c759; color: white; }
.actions .submit-btn { flex-grow: 1; width: auto; margin-top: 0; grid-column: auto; }
@media (max-width: 768px) {
    .sample-item { flex-direction: column; align-items: stretch; }
    .sample-fields { flex-direction: column; align-items: stretch; gap: 15px; }
    .remove-btn { height: auto; margin-top: 15px; width: auto; padding: 8px 20px; align-self: flex-end; }
    .form-grid { grid-template-columns: 1fr; }
}
</style>
