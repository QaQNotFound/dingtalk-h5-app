<script setup>
import { reactive, onMounted, computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { user } from '../services/user.js';
import { showToast } from '../services/appState.js';

const route = useRoute();
const router = useRouter();
const taskId = route.params.id;
const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);

const detailForm = reactive({
  sampleName: '', trackingNumber: '', unitPrice: null, quantity: 1,
  status: '', statusDetail: '', specification: '', purpose: '', remarks: '',
  handlerName: '', handlerUserId: '', custodianName: '', custodianUserId: '',
  userName: '', userUserId: '', sample_image: [], invoice_image: [],
  factoryContactPerson: '', factoryContactMethod: '', paymentType: ''
});

const totalAmount = computed(() => {
  const price = parseFloat(detailForm.unitPrice);
  const qty = parseInt(detailForm.quantity);
  if (!isNaN(price) && !isNaN(qty) && price >= 0 && qty > 0) return (price * qty).toFixed(2);
  return '';
});

onMounted(() => {
  fetch(`/api/samples/detail/${taskId}?userId=${user.userId}`)
    .then(res => res.json())
    .then(data => {
      if (data.error) {
        showToast(data.error, 'error');
        router.replace({ name: 'my-tasks' });
      } else {
        detailForm.sampleName = data.sample_name || '';
        detailForm.trackingNumber = data.tracking_number || '';
        detailForm.unitPrice = data.unit_price;
        detailForm.quantity = data.quantity || 1;
        detailForm.status = data.inventory_status || '';
        detailForm.statusDetail = data.status_detail || '';
        detailForm.specification = data.specification || '';
        detailForm.purpose = data.purpose || '';
        detailForm.remarks = data.remarks || '';
        detailForm.handlerName = data.handler_name || '';
        detailForm.handlerUserId = data.handler_userid || '';
        detailForm.custodianName = data.custodian_name || '';
        detailForm.custodianUserId = data.custodian_userid || '';
        detailForm.userName = data.user_name || '';
        detailForm.userUserId = data.user_userid || '';
        detailForm.factoryContactPerson = data.factory_contact_person || '';
        detailForm.factoryContactMethod = data.factory_contact_method || '';
        detailForm.paymentType = data.payment_type || '';
        detailForm.sample_image = data.sample_image || [];
        detailForm.invoice_image = data.invoice_image || [];
      }
    })
    .catch(error => {
        console.error("获取样品详情失败:", error);
        showToast('获取样品详情失败，请检查网络或刷新', 'error');
    });
});

function submitDetailForm() {
  fetch('/api/samples/update', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ taskId: taskId, detailForm: detailForm, userId: user.userId })
  })
  .then(res => res.json())
  .then(data => {
    if (data.success) {
      showToast('信息更新成功！', 'success');
      router.replace({ name: 'my-tasks' });
    } else {
      showToast('提交失败: ' + (data.error || data.details), 'error');
    }
  });
}

function selectDetailUser(fieldType) {
  window.dd.biz.contact.complexPicker({
    title: `选择${fieldType}`, corpId: user.corpId, multiple: false, maxUsers: 1,
    onSuccess: (res) => {
      if (res.users && res.users.length > 0) {
        const u = res.users[0];
        detailForm[`${fieldType}Name`] = u.name;
        detailForm[`${fieldType}UserId`] = u.emplId;
      }
    }
  });
}

function fillAllUsers() {
   window.dd.biz.contact.complexPicker({
    title: "选择负责人", corpId: user.corpId, multiple: false, maxUsers: 1,
    onSuccess: (res) => {
      if (res.users && res.users.length > 0) {
        const u = res.users[0];
        detailForm.handlerName = u.name;
        detailForm.handlerUserId = u.emplId;
        detailForm.custodianName = u.name;
        detailForm.custodianUserId = u.emplId;
        detailForm.userName = u.name;
        detailForm.userUserId = u.emplId;
      }
    }
   });
}

function uploadImage(imageType) {
  if (!isMobile) {
    showToast("请在钉钉移动端使用上传功能", 'error');
    return;
  }

  window.dd.biz.util.chooseImage({
    multiple: false,
    onSuccess: (result) => {
      if (!result || !result.filePaths || result.filePaths.length === 0) {
        return;
      }
      const localImagePath = result.filePaths[0];
      showToast('图片已选择，正在上传...', 'success', 0);

      const uploadUrl = `${window.location.origin}/api/samples/upload_direct?taskId=${taskId}&imageType=${imageType}`;

      window.dd.biz.util.uploadFile({
        url: uploadUrl,
        filePath: localImagePath,
        fileName: 'file',
        onSuccess: (res) => {
          try {
            const serverResponse = JSON.parse(res.data);
            if (serverResponse.success) {
              showToast('上传成功！', 'success');
              if (imageType === 'sample') {
                detailForm.sample_image.push(serverResponse.imageUrl);
              } else if (imageType === 'invoice') {
                detailForm.invoice_image.push(serverResponse.imageUrl);
              }
            } else {
              showToast('上传到服务器失败: ' + serverResponse.error, 'error');
            }
          } catch (e) {
            showToast('解析服务器响应失败', 'error');
          }
        },
        onFail: (err) => {
          showToast('上传过程失败: ' + JSON.stringify(err), 'error');
        }
      });
    },
    onFail: (err) => {
      if (err && err.errorCode != -1) {
        showToast('选择图片失败', 'error');
      }
    }
  });
}

function removeImage(imageType, index) {
  if (imageType === 'sample') {
    detailForm.sample_image.splice(index, 1);
  } else if (imageType === 'invoice') {
    detailForm.invoice_image.splice(index, 1);
  }
}

const getFullImageUrl = (relativePath) => {
    if (!relativePath) return '';
    return `/${relativePath.replace(/^\//, '')}`;
};

function previewImage(images, index) {
  if (!images || images.length === 0) return;
  const fullUrls = images.map(img => `${window.location.origin}${getFullImageUrl(img)}`);
  window.dd.biz.util.previewImage({
    urls: fullUrls,
    current: fullUrls[index],
    onSuccess: () => {},
    onFail: (err) => {
      showToast('预览失败', 'error');
    }
  });
}

function scanBarcode() {
  if (!isMobile) return showToast('请在钉钉移动端使用扫码功能', 'error');
  window.dd.biz.util.scan({
    type: 'barCode',
    onSuccess: (data) => { detailForm.trackingNumber = data.text; },
    onFail: (err) => { if (err.errorCode != -1) showToast('扫码失败', 'error'); }
  });
}
</script>

<template>
  <div class="welcome-header">
    <h2>样品信息补充</h2>
  </div>

  <form @submit.prevent="submitDetailForm">
    <div class="form-grid">
      <div class="form-group">
        <label for="sampleName">样品名称</label>
        <input type="text" id="sampleName" v-model="detailForm.sampleName" required placeholder="请输入样品名称">
      </div>
      <div class="form-group">
        <label for="trackingNumber">样品快递单号</label>
        <div class="input-with-icon">
          <input type="text" id="trackingNumber" v-model="detailForm.trackingNumber" style="background-color:#eee;" placeholder="请输入或扫描快递单号">
          <img src="/scan.png" class="scan-icon" @click="scanBarcode" alt="扫码">
        </div>
      </div>
      <div class="form-group">
        <label for="unitPrice">样品单价 (元)</label>
        <input type="number" id="unitPrice" v-model.number="detailForm.unitPrice" placeholder="请输入单价">
      </div>
      <div class="form-group">
        <label for="quantity">样品数量</label>
        <input type="number" id="quantity" v-model.number="detailForm.quantity" placeholder="请输入数量">
      </div>
      <div class="form-group">
        <label for="totalAmount">样品总金额 (元)</label>
        <input type="text" id="totalAmount" :value="totalAmount" placeholder="总金额支持自动计算" readonly>
      </div>
      <div class="form-group">
        <label for="paymentType">样品类型</label>
        <select id="paymentType" v-model="detailForm.paymentType" required>
          <option value="" disabled hidden>请选择样品类型</option>
          <option value="prepaid">寄付件</option>
          <option value="cod">到付件</option>
          <option value="purchase">采购件</option>
        </select>
      </div>

      <div class="form-group">
        <label for="status">在库状态</label>
        <select id="status" v-model="detailForm.status" required>
          <option value="" disabled hidden>请选择在库状态</option>
          <option value="in_company">在公司</option>
          <option value="to_factory">已寄给工厂</option>
          <option value="to_customer">已寄给客人</option>
        </select>
      </div>
      <div class="form-group full-width" v-if="detailForm.status === 'to_factory' || detailForm.status === 'to_customer'">
        <label for="statusDetail">具体去向说明 (必填)</label>
        <input type="text" id="statusDetail" v-model="detailForm.statusDetail" placeholder="例如：寄给哪个工厂/客人">
      </div>
      <div class="form-group">
        <label for="factoryContactPerson">工厂联系人</label>
        <input type="text" id="factoryContactPerson" v-model="detailForm.factoryContactPerson" placeholder="请输入联系人姓名">
      </div>
      <div class="form-group">
        <label for="factoryContactMethod">工厂联系方式</label>
        <input type="text" id="factoryContactMethod" v-model="detailForm.factoryContactMethod" placeholder="请输入电话或微信">
      </div>
      <div class="form-group full-width">
        <label for="specification">样品规格</label>
        <textarea id="specification" rows="3" v-model="detailForm.specification" placeholder="请输入样品规格"></textarea>
      </div>
      <div class="form-group full-width">
        <label for="purpose">样品用途</label>
        <textarea id="purpose" rows="3" v-model="detailForm.purpose" placeholder="请输入样品用途"></textarea>
      </div>

      <div class="form-group">
        <label for="handler">经办人</label>
        <input type="text" id="handler" v-model="detailForm.handlerName" @click="selectDetailUser('handler')" readonly required placeholder="请点击选择经办人">
      </div>
      <div class="form-group">
        <label for="custodian">保管人</label>
        <input type="text" id="custodian" v-model="detailForm.custodianName" @click="selectDetailUser('custodian')" readonly required placeholder="请点击选择保管人">
      </div>
      <div class="form-group">
        <label for="user">使用人</label>
        <input type="text" id="user" v-model="detailForm.userName" @click="selectDetailUser('user')" readonly required placeholder="请点击选择使用人">
      </div>
      <div class="form-group full-width">
        <button type="button" @click="fillAllUsers" class="quick-fill-btn">一键填写相同经办/保管/使用人</button>
      </div>
      <div class="form-group full-width">
        <label for="remarks">备注说明</label>
        <textarea id="remarks" rows="3" v-model="detailForm.remarks"></textarea>
      </div>
      <div class="form-group full-width">
        <label>样品图片 (最多5张)</label>
        <div class="image-uploader-grid">
          <div v-for="(img, index) in detailForm.sample_image" :key="img" class="image-thumbnail-wrapper">
            <img :src="getFullImageUrl(img)" @click="previewImage(detailForm.sample_image, index)" class="image-thumbnail">
            <button type="button" @click="removeImage('sample', index)" class="delete-image-btn">×</button>
          </div>
          <div v-if="!detailForm.sample_image || detailForm.sample_image.length < 5" @click="uploadImage('sample')" class="add-image-btn">+</div>
        </div>
      </div>
      <div class="form-group full-width">
        <label>发票/付款截图 (最多5张)</label>
        <div class="image-uploader-grid">
          <div v-for="(img, index) in detailForm.invoice_image" :key="img" class="image-thumbnail-wrapper">
            <img :src="getFullImageUrl(img)" @click="previewImage(detailForm.invoice_image, index)" class="image-thumbnail">
            <button type="button" @click="removeImage('invoice', index)" class="delete-image-btn">×</button>
          </div>
          <div v-if="!detailForm.invoice_image || detailForm.invoice_image.length < 5" @click="uploadImage('invoice')" class="add-image-btn">+</div>
        </div>
      </div>
      
      <!-- 【修改】移除 "返回选择" 按钮和外层容器 -->
      <button type="submit" class="submit-btn">提交详细信息</button>

    </div>
  </form>
</template>

<style scoped>
        .form-group.amount-group { flex: 1; min-width: 100px;}
        .image-uploader-grid { display: flex; flex-wrap: wrap; gap: 10px; align-items: center; margin-top: 5px; }
        .image-thumbnail-wrapper { position: relative; width: 80px; height: 80px; }
        .image-thumbnail { width: 100%; height: 100%; border-radius: 6px; border: 1px solid #ddd; object-fit: cover; cursor: pointer; }
        .delete-image-btn { position: absolute; top: -8px; right: -8px; width: 20px; height: 20px; background-color: rgba(0,0,0,0.6); color: white; border: none; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 12px; cursor: pointer; line-height: 20px; }
        .add-image-btn { width: 80px; height: 80px; border: 2px dashed #ccc; border-radius: 6px; display: flex; align-items: center; justify-content: center; color: #ccc; font-size: 30px; cursor: pointer; background-color: #f9f9f9; }
        .add-image-btn:hover { border-color: #aaa; color: #aaa; }
        .quick-fill-btn { width: 100%; padding: 10px; background-color: #f0f0f0; color: #333; border: 1px solid #ccc; border-radius: 4px; cursor: pointer; font-size: 14px; text-align: center; margin-top: 5px; }
        .quick-fill-btn:hover { background-color: #e8e8e8; }
        .submit-btn {}
</style>