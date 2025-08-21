<script setup>
import { ref, computed, onMounted } from 'vue';
import adminApi from '@/services/admin.js';
import { showToast } from '@/services/appState';

// --- State ---
const allSamples = ref([]);
const searchQuery = ref('');
const filters = ref({ status: '', payment_type: '', month: '', express_type: '' });
const sortKey = ref('id');
const sortOrder = ref('desc');
const currentPage = ref(1);
const itemsPerPage = ref(15);
const isModalVisible = ref(false);
const selectedSample = ref(null);
const isExportModalVisible = ref(false);

const availableExportFields = ref({
    'id': 'ID', 'express_type': '快递类型', 'status': '流程状态', 'recipient_name': '样品接收人', 
    'sample_name': '样品名称', 'payment_type': '样品类型', 'tracking_number': '样品快递单号', 
    'unit_price': '样品单价', 'quantity': '样品数量', 'total_amount': '样品总金额', 
    'inventory_status': '在库状态', 'status_detail': '具体去向', 'specification': '样品规格', 
    'purpose': '样品用途', 'handler_name': '经办人', 'custodian_name': '保管人', 
    'user_name': '使用人', 'remarks': '备注说明', 'created_at': '登记时间', 
    'updated_at': '更新时间', 'sample_image': '样品图片链接', 'invoice_image': '发票/截图链接',
    'reimbursement_amount': '报销金额', 'reimbursement_date': '报销日期', 'reimbursement_company': '报销公司'
});
const displayedFields = ref(Object.keys(availableExportFields.value));
const selectedExportFields = ref([...displayedFields.value]);

// --- Lifecycle ---
onMounted(fetchSamples);

// --- Computed ---
const availableMonths = computed(() => {
    const months = new Set();
    allSamples.value.forEach(s => {
        if (s.created_at) {
            const date = new Date(s.created_at * 1000);
            months.add(`${date.getFullYear()}-${(date.getMonth() + 1).toString().padStart(2, '0')}`);
        }
    });
    return Array.from(months).sort().reverse();
});

const filteredAndSortedSamples = computed(() => {
    let result = [...allSamples.value];
    const query = searchQuery.value.toLowerCase();
    if (query) {
        result = result.filter(s => Object.values(s).some(val => String(val).toLowerCase().includes(query)));
    }
    if (filters.value.status) result = result.filter(s => s.status === filters.value.status);
    if (filters.value.payment_type) result = result.filter(s => s.payment_type === filters.value.payment_type);
    if (filters.value.express_type) result = result.filter(s => s.express_type === filters.value.express_type);
    if (filters.value.month) {
        result = result.filter(s => s.created_at && `${new Date(s.created_at * 1000).getFullYear()}-${(new Date(s.created_at * 1000).getMonth() + 1).toString().padStart(2, '0')}` === filters.value.month);
    }
    return result.sort((a, b) => {
        let valA = a[sortKey.value] ?? '', valB = b[sortKey.value] ?? '';
        if (valA < valB) return sortOrder.value === 'asc' ? -1 : 1;
        if (valA > valB) return sortOrder.value === 'asc' ? 1 : -1;
        return 0;
    });
});

const totalPages = computed(() => Math.ceil(filteredAndSortedSamples.value.length / itemsPerPage.value));
const paginatedSamples = computed(() => {
    const start = (currentPage.value - 1) * itemsPerPage.value;
    return filteredAndSortedSamples.value.slice(start, start + itemsPerPage.value);
});

// --- Methods ---
function fetchSamples() {
  adminApi.getAllSamples().then(data => {
    if (Array.isArray(data)) allSamples.value = data;
  }).catch(err => console.error("获取样品数据失败:", err));
}

const getFullImageUrl = (relativePath) => {
    if (!relativePath) return '';
    return `/${relativePath.replace(/^\//, '')}`;
};

const previewImage = (imagePath) => {
    if (!imagePath) return;
    window.open(getFullImageUrl(imagePath), '_blank');
};

const formatTimestamp = (ts) => ts ? new Date(ts * 1000).toLocaleString('zh-CN', { timeZone: 'Asia/Shanghai' }) : '';
const formatPaymentType = (type) => ({ 'prepaid': '寄付件', 'cod': '到付件', 'purchase': '采购件' }[type] || type || '未指定');
const formatInventoryStatus = (status) => ({ 'in_company': '在公司', 'to_factory': '已寄给工厂', 'to_customer': '已寄给客人' }[status] || status || '未指定');
const calculateTotal = (price, qty) => {
    const p = parseFloat(price), q = parseInt(qty);
    return !isNaN(p) && !isNaN(q) && p >= 0 && q > 0 ? (p * q).toFixed(2) : '';
};
const formatCell = (sample, fieldKey) => {
    const otherExpressOnlyFields = ['id', 'express_type', 'status', 'recipient_name', 'tracking_number'];
    if (sample.express_type === '其他快递' && !otherExpressOnlyFields.includes(fieldKey)) {
        return '';
    }
    if (fieldKey === 'total_amount') return calculateTotal(sample.unit_price, sample.quantity);
    if (['created_at', 'updated_at'].includes(fieldKey)) return formatTimestamp(sample[fieldKey]);
    if (fieldKey === 'payment_type') return formatPaymentType(sample.payment_type);
    if (fieldKey === 'inventory_status') return formatInventoryStatus(sample.inventory_status);
    return sample[fieldKey];
};
const sortBy = (key) => {
    if (sortKey.value === key) sortOrder.value = sortOrder.value === 'asc' ? 'desc' : 'asc';
    else { sortKey.value = key; sortOrder.value = 'desc'; }
};
const showDetails = (sample) => { selectedSample.value = JSON.parse(JSON.stringify(sample)); isModalVisible.value = true; };
const closeModal = () => isModalVisible.value = false;
const sendReminder = (sample) => {
    if (confirm(`确定要提醒 "${sample.recipient_name}" 处理此样品吗？`)) {
        adminApi.sendReminder(sample.id).then(data => data.success && showToast('提醒发送成功！', 'success'));
    }
};
const saveFinancialDetails = () => {
    const { id, reimbursement_amount, reimbursement_date, reimbursement_company } = selectedSample.value;
    adminApi.saveFinancialDetails(id, { amount: reimbursement_amount, date: reimbursement_date, company: reimbursement_company })
        .then(data => {
            if (data.success) {
                showToast('财务信息保存成功！', 'success');
                fetchSamples();
                closeModal();
            }
        });
};
const applyAndExport = () => {
    applyFields();
    const params = new URLSearchParams();
    // ▼▼▼ 【核心修改5】将所有筛选条件都添加到导出参数中 ▼▼▼
    if (searchQuery.value) params.append('searchQuery', searchQuery.value);
    if (filters.value.status) params.append('status', filters.value.status);
    if (filters.value.payment_type) params.append('payment_type', filters.value.payment_type);
    if (filters.value.express_type) params.append('express_type', filters.value.express_type); // 新增此行
    if (selectedExportFields.value.length > 0) {
        params.append('fields', selectedExportFields.value.join(','));
    }
    window.open(`/api/admin/export_excel?${params.toString()}`, '_blank');
    isExportModalVisible.value = false;
};
const applyFields = () => { displayedFields.value = [...selectedExportFields.value]; isExportModalVisible.value = false; };
const selectAllFields = (select) => selectedExportFields.value = select ? Object.keys(availableExportFields.value) : [];

</script>

<template>
    <div class="action-bar">
        <div class="filters">
            <input type="text" v-model="searchQuery" placeholder="全局模糊搜索...">
            <select v-model="filters.status"><option value="">所有流程</option><option value="pending_info">待处理</option><option value="completed">已完成</option></select>
            <select v-model="filters.express_type">
                <option value="">所有快递类型</option>
                <option value="样品">样品</option>
                <option value="其他快递">其他快递</option>
            </select>
            <select v-model="filters.payment_type"><option value="">所有样品类型</option><option value="prepaid">寄付件</option><option value="cod">到付件</option><option value="purchase">采购件</option></select>
            <select v-model="filters.month"><option value="">所有月份</option><option v-for="month in availableMonths" :key="month" :value="month">{{ month }}</option></select>
        </div>
        <button class="btn btn-primary" @click="isExportModalVisible = true">选择字段/导出</button>
    </div>
    <div style="overflow-x: auto;">
        <table>
            <thead>
                <tr>
                    <th v-for="fieldKey in displayedFields" :key="fieldKey" class="sortable" @click="sortBy(fieldKey)">
                        {{ availableExportFields[fieldKey] }}
                        <span v-if="sortKey === fieldKey">{{ sortOrder === 'asc' ? '▲' : '▼' }}</span>
                    </th>
                    <th>操作</th>
                </tr>
            </thead>
            <tbody>
                <tr v-for="sample in paginatedSamples" :key="sample.id">
                    <td v-for="fieldKey in displayedFields" :key="fieldKey">{{ formatCell(sample, fieldKey) }}</td>
                    <td>
                        <template v-if="sample.express_type !== '其他快递'">
                            <button class="btn btn-secondary" @click="showDetails(sample)">查看/审批</button>
                            <button v-if="sample.status === 'pending_info'" class="btn" @click="sendReminder(sample)">提醒</button>
                        </template>
                    </td>
                </tr>
            </tbody>
        </table>
    </div>
    <div class="pagination">
        <button @click="currentPage--" :disabled="currentPage <= 1">上一页</button>
        <span>第 {{ currentPage }} / {{ totalPages }} 页</span>
        <button @click="currentPage++" :disabled="currentPage >= totalPages">下一页</button>
    </div>

    <!-- 弹窗 -->
    <div v-if="isModalVisible" class="modal-overlay" @click.self="closeModal">
        <div class="modal-content" v-if="selectedSample">
            <div class="modal-header">
                <h2>详情 (ID: {{ selectedSample.id }})</h2><button @click="closeModal" class="modal-close-btn">&times;</button>
            </div>
            <dl class="detail-grid">
                <dt>样品名称</dt><dd>{{ selectedSample.sample_name }}</dd>
                <dt>快递单号</dt><dd>{{ selectedSample.tracking_number }}</dd>
                <dt>样品接收人</dt><dd>{{ selectedSample.recipient_name }}</dd>
                <dt>样品类型</dt><dd>{{ formatPaymentType(selectedSample.payment_type) }}</dd>
                <dt>单价 / 数量</dt><dd>{{ selectedSample.unit_price }} / {{ selectedSample.quantity }}</dd>
                <dt>样品总金额</dt><dd>{{ calculateTotal(selectedSample.unit_price, selectedSample.quantity) }}</dd>
                <dt>在库状态</dt><dd>{{ formatInventoryStatus(selectedSample.inventory_status) }}</dd>
                <dt>具体去向</dt><dd>{{ selectedSample.status_detail }}</dd>
                <dt>工厂联系人</dt><dd>{{ selectedSample.factory_contact_person }}</dd>
                <dt>联系方式</dt><dd>{{ selectedSample.factory_contact_method }}</dd>
                <dt>经办人</dt><dd>{{ selectedSample.handler_name }}</dd>
                <dt>保管人</dt><dd>{{ selectedSample.custodian_name }}</dd>
                <dt>使用人</dt><dd>{{ selectedSample.user_name }}</dd>
                <dt>样品规格</dt><dd>{{ selectedSample.specification }}</dd>
                <dt>样品用途</dt><dd>{{ selectedSample.purpose }}</dd>
                <dt>备注</dt><dd>{{ selectedSample.remarks }}</dd>
                <dt>样品图片</dt>
                <dd>
                    <div class="detail-images">
                        <img v-for="img in selectedSample.sample_image" :key="img" :src="getFullImageUrl(img)" class="detail-thumbnail" @click="previewImage(img)">
                    </div>
                </dd>
                <dt>发票/截图</dt>
                <dd>
                    <div class="detail-images">
                        <img v-for="img in selectedSample.invoice_image" :key="img" :src="getFullImageUrl(img)" class="detail-thumbnail" @click="previewImage(img)">
                    </div>
                </dd>
                <hr class="grid-separator">
                <dt>报销金额</dt>
                <dd><input type="number" v-model.number="selectedSample.reimbursement_amount" placeholder="输入已审批报销的金额"></dd>
                <dt>报销日期</dt>
                <dd><input type="date" v-model="selectedSample.reimbursement_date"></dd>
                <dt>报销公司</dt>
                <dd>
                    <select v-model="selectedSample.reimbursement_company">
                        <option value="">请选择</option><option value="江苏平义">江苏平义</option><option value="上海平义">上海平义</option>
                    </select>
                </dd>
            </dl>
             <div class="modal-footer"><button class="btn btn-primary" @click="saveFinancialDetails">保存财务信息</button></div>
        </div>
    </div>
    <div v-if="isExportModalVisible" class="modal-overlay" @click.self="isExportModalVisible = false">
        <div class="modal-content">
            <div class="modal-header"><h2>选择字段/导出</h2><button @click="isExportModalVisible = false" class="modal-close-btn">&times;</button></div>
            <div class="action-bar"><button class="btn" @click="selectAllFields(true)">全选</button><button class="btn" @click="selectAllFields(false)">全不选</button></div>
            <div class="export-fields-grid">
                <label v-for="(label, key) in availableExportFields" :key="key"><input type="checkbox" :value="key" v-model="selectedExportFields"> {{ label }}</label>
            </div>
            <div class="modal-footer">
                <button class="btn btn-secondary" @click="applyFields">仅应用</button><button class="btn btn-primary" @click="applyAndExport">应用并导出</button>
            </div>
        </div>
    </div>
</template>
<style scoped>
/* 表格基础样式 */
table { width: 100%; border-collapse: collapse; margin-top: 20px; table-layout: auto; }
th, td { border: 1px solid #ddd; padding: 10px; text-align: left; font-size: 14px; word-break: break-word; white-space: nowrap; }
th { background-color: #f8f8f8; font-weight: bold; }
th.sortable { cursor: pointer; user-select: none; }
th.sortable:hover { background-color: #f0f0f0; }
select { padding: 5px; border-radius: 4px; border: 1px solid #ccc; }

/* 顶部操作栏和筛选器 */
.action-bar { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; flex-wrap: wrap; gap: 10px;}
.filters { display: flex; gap: 10px; align-items: center; }
.filters input, .filters select { padding: 8px; border-radius: 4px; border: 1px solid #ccc; font-size: 14px; }

/* 按钮通用样式 */
.btn { padding: 8px 16px; border: none; border-radius: 4px; cursor: pointer; font-size: 14px; text-decoration: none; display: inline-block; }
.btn-primary { background-color: #007aff; color: white; }
.btn-secondary { background-color: #f0f0f0; color: #333; }

/* 分页 */
.pagination { margin-top: 20px; display: flex; justify-content: center; align-items: center; gap: 10px; }
.pagination button { padding: 5px 10px; }

/* 弹窗 (Modal) 遮罩和内容框 */
.modal-overlay { position: fixed; top: 0; left: 0; width: 100%; height: 100%; background-color: rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center; z-index: 1000; }
.modal-content { background-color: white; padding: 30px; border-radius: 8px; max-width: 600px; width: 90%; max-height: 80vh; overflow-y: auto; }
.modal-header { display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #eee; padding-bottom: 15px; margin-bottom: 20px; }
.modal-header h2 { margin: 0; }
.modal-close-btn { font-size: 24px; border: none; background: none; cursor: pointer; }
.modal-footer { margin-top: 20px; text-align: right; display: flex; gap: 10px; justify-content: flex-end; }

/* 详情弹窗内的网格布局 */
.detail-grid { display: grid; grid-template-columns: 1fr 2fr; gap: 10px 20px; }
.detail-grid dt { font-weight: bold; color: #555; }
.detail-grid dd { margin: 0; white-space: pre-wrap; word-break: break-all; }
.detail-grid dd input, .detail-grid dd select { width: 100%; padding: 8px; border: 1px solid #ccc; border-radius: 4px; box-sizing: border-box; }
.detail-images { display: flex; gap: 10px; flex-wrap: wrap; margin-top: 5px; }
.detail-thumbnail { width: 80px; height: 80px; object-fit: cover; border-radius: 4px; border: 1px solid #ddd; cursor: pointer; }

.grid-separator {
    grid-column: 1 / -1;
    border: none;
    border-top: 1px solid #eee;
    margin: 15px 0;
}

/* 导出字段选择弹窗的网格布局 */
.export-fields-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; }
.export-fields-grid label { display: flex; align-items: center; gap: 5px; }
</style>