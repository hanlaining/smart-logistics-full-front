<template>
  <el-dialog
    :model-value="modelValue"
    title="订单详情"
    width="640px"
    destroy-on-close
    class="order-detail-dialog"
    @update:model-value="emit('update:modelValue', $event)"
    @close="handleClose"
  >
    <div v-loading="loading" class="detail-body">
      <template v-if="detail">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="订单号">{{ detail.orderNo }}</el-descriptions-item>
          <el-descriptions-item label="状态">
            <el-tag :type="getStatusType(detail.status)">{{ getStatusText(detail.status) }}</el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="客户姓名">{{ detail.customerName }}</el-descriptions-item>
          <el-descriptions-item label="联系电话">{{ detail.customerPhone }}</el-descriptions-item>
          <el-descriptions-item label="配送地址" :span="2">{{ detail.address }}</el-descriptions-item>
          <el-descriptions-item label="货物信息">{{ detail.goods }}</el-descriptions-item>
          <el-descriptions-item label="货物类型">{{ detail.goodsType }}</el-descriptions-item>
          <el-descriptions-item label="重量(kg)">{{ detail.weight }}</el-descriptions-item>
          <el-descriptions-item label="体积(m³)">{{ detail.volume }}</el-descriptions-item>
          <el-descriptions-item label="金额">¥{{ detail.amount }}</el-descriptions-item>
          <el-descriptions-item label="创建时间">{{ detail.createTime }}</el-descriptions-item>
          <el-descriptions-item label="预计送达" :span="2">{{ detail.estimateTime }}</el-descriptions-item>
        </el-descriptions>
      </template>
      <el-empty v-else-if="!loading" description="未找到订单信息" />
    </div>
    <template #footer>
      <el-button @click="handleClose">关闭</el-button>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, computed, watch } from 'vue'

const props = defineProps({
  modelValue: { type: Boolean, default: false },
  orderId: { type: [String, Number], default: '' },
  /** 直接传入订单行数据时优先使用，避免二次请求 */
  order: { type: Object, default: null }
})

const emit = defineEmits(['update:modelValue', 'refresh'])

const loading = ref(false)
const detail = computed(() => props.order || null)

const statusMap = {
  pending: { text: '待处理', type: 'info' },
  accepted: { text: '已接单', type: 'primary' },
  delivering: { text: '配送中', type: 'warning' },
  completed: { text: '已完成', type: 'success' },
  cancelled: { text: '已取消', type: 'danger' }
}
const getStatusText = (s) => statusMap[s]?.text || s
const getStatusType = (s) => statusMap[s]?.type || 'info'

watch(() => props.modelValue, (visible) => {
  if (!visible) loading.value = false
})

function handleClose() {
  emit('update:modelValue', false)
  emit('refresh')
}
</script>

<style lang="scss" scoped>
.order-detail-dialog {
  :deep(.el-dialog__body) {
    padding: 16px 20px;
  }
}
.detail-body {
  min-height: 120px;
}
</style>
