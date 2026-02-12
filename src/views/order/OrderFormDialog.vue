<template>
  <el-dialog
    :model-value="modelValue"
    :title="formData.id ? '编辑订单' : '新建订单'"
    width="720px"
    destroy-on-close
    close-on-click-modal="false"
    @update:model-value="$emit('update:modelValue', $event)"
    @closed="handleClosed"
  >
    <el-form
      ref="formRef"
      :model="formData"
      :rules="rules"
      label-width="100px"
      class="order-form-in-dialog"
    >
      <el-row :gutter="16">
        <el-col :span="12">
          <h4 class="section-title">发件人信息</h4>
          <el-form-item label="发件人姓名" prop="senderName">
            <el-input v-model="formData.senderName" placeholder="请输入发件人姓名" />
          </el-form-item>
          <el-form-item label="发件人电话" prop="senderPhone">
            <el-input v-model="formData.senderPhone" placeholder="请输入发件人电话" />
          </el-form-item>
          <el-form-item label="发件地址" prop="senderAddress">
            <el-input v-model="formData.senderAddress" type="textarea" :rows="2" placeholder="请输入详细地址" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <h4 class="section-title">收件人信息</h4>
          <el-form-item label="收件人姓名" prop="receiverName">
            <el-input v-model="formData.receiverName" placeholder="请输入收件人姓名" />
          </el-form-item>
          <el-form-item label="收件人电话" prop="receiverPhone">
            <el-input v-model="formData.receiverPhone" placeholder="请输入收件人电话" />
          </el-form-item>
          <el-form-item label="收件地址" prop="receiverAddress">
            <el-input v-model="formData.receiverAddress" type="textarea" :rows="2" placeholder="请输入详细地址" />
          </el-form-item>
        </el-col>
      </el-row>
      <el-divider />
      <el-row :gutter="16">
        <el-col :span="8">
          <el-form-item label="货物类型" prop="goodsType">
            <el-select v-model="formData.goodsType" placeholder="请选择" style="width: 100%">
              <el-option label="普通快递" value="normal" />
              <el-option label="生鲜冷链" value="fresh" />
              <el-option label="电子产品" value="electronics" />
              <el-option label="大件物流" value="large" />
              <el-option label="同城急送" value="express" />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="重量(kg)" prop="weight">
            <el-input-number v-model="formData.weight" :min="0" :precision="2" style="width: 100%" />
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="体积(m³)" prop="volume">
            <el-input-number v-model="formData.volume" :min="0" :precision="2" style="width: 100%" />
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="16">
        <el-col :span="12">
          <el-form-item label="运费金额" prop="totalFee">
            <el-input-number v-model="formData.totalFee" :min="0" :precision="2" style="width: 100%" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="订单状态" prop="orderStatus">
            <el-select v-model="formData.orderStatus" placeholder="请选择" style="width: 100%">
              <el-option label="待接单" :value="1" />
              <el-option label="已取件" :value="2" />
              <el-option label="运输中" :value="3" />
              <el-option label="派送中" :value="4" />
              <el-option label="已签收" :value="5" />
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>
      <el-form-item label="备注">
        <el-input v-model="formData.remark" type="textarea" :rows="2" placeholder="请输入备注" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="handleCancel">取消</el-button>
      <el-button @click="handleReset">重置</el-button>
      <el-button type="primary" @click="handleSubmit" :loading="submitting">保存</el-button>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, reactive, watch } from 'vue'
import { ElMessage } from 'element-plus'
import { createOrder, updateOrder } from '@/api/modules/order'

const props = defineProps({
  modelValue: { type: Boolean, default: false },
  orderData: { type: Object, default: () => ({}) },
})

const emit = defineEmits(['update:modelValue', 'success'])

const formRef = ref(null)
const submitting = ref(false)

const formData = reactive({
  id: null,
  senderName: '',
  senderPhone: '',
  senderAddress: '',
  receiverName: '',
  receiverPhone: '',
  receiverAddress: '',
  goodsType: 'normal',
  weight: 0,
  volume: 0,
  totalFee: 0,
  orderStatus: 1,
  remark: '',
})

const rules = {
  senderName: [{ required: true, message: '请输入发件人姓名', trigger: 'blur' }],
  senderPhone: [
    { required: true, message: '请输入发件人电话', trigger: 'blur' },
    { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号', trigger: 'blur' },
  ],
  senderAddress: [{ required: true, message: '请输入发件地址', trigger: 'blur' }],
  receiverName: [{ required: true, message: '请输入收件人姓名', trigger: 'blur' }],
  receiverPhone: [
    { required: true, message: '请输入收件人电话', trigger: 'blur' },
    { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号', trigger: 'blur' },
  ],
  receiverAddress: [{ required: true, message: '请输入收件地址', trigger: 'blur' }],
  goodsType: [{ required: true, message: '请选择货物类型', trigger: 'change' }],
  weight: [{ required: true, message: '请输入重量', trigger: 'blur' }],
  volume: [{ required: true, message: '请输入体积', trigger: 'blur' }],
  totalFee: [{ required: true, message: '请输入运费金额', trigger: 'blur' }],
}

watch(
  () => props.modelValue,
  (visible) => {
    if (visible) {
      const d = props.orderData || {}
      Object.assign(formData, {
        id: d.id ?? null,
        senderName: d.senderName ?? '',
        senderPhone: d.senderPhone ?? '',
        senderAddress: d.senderAddress ?? '',
        receiverName: d.receiverName ?? '',
        receiverPhone: d.receiverPhone ?? '',
        receiverAddress: d.receiverAddress ?? '',
        goodsType: d.goodsType ?? 'normal',
        weight: d.weight ?? 0,
        volume: d.volume ?? 0,
        totalFee: d.totalFee ?? 0,
        orderStatus: d.orderStatus ?? 1,
        remark: d.remark ?? '',
      })
    }
  }
)

const handleSubmit = async () => {
  if (!formRef.value) return
  await formRef.value.validate(async (valid) => {
    if (!valid) return
    submitting.value = true
    try {
      if (formData.id) {
        await updateOrder(formData.id, formData)
        ElMessage.success('订单更新成功')
      } else {
        await createOrder(formData)
        ElMessage.success('订单创建成功')
      }
      emit('update:modelValue', false)
      emit('success')
    } catch (error) {
      ElMessage.error(error?.message || '操作失败')
    } finally {
      submitting.value = false
    }
  })
}

const handleReset = () => {
  formRef.value?.resetFields()
}

const handleCancel = () => {
  emit('update:modelValue', false)
}

const handleClosed = () => {
  formRef.value?.resetFields()
}
</script>

<style lang="scss" scoped>
.section-title {
  margin: 0 0 12px 0;
  padding-bottom: 8px;
  border-bottom: 1px solid #ebeef5;
  font-size: 14px;
  color: #303133;
}
.order-form-in-dialog {
  max-height: 60vh;
  overflow-y: auto;
}
</style>
