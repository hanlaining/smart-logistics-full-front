<template>
  <el-tag
    :type="tagType"
    :size="size"
    :effect="effect"
    :class="customClass"
  >
    <slot>
      {{ statusText }}
    </slot>
  </el-tag>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  status: {
    type: [String, Number],
    default: ''
  },
  type: {
    type: String,
    default: '' // 可选：primary, success, warning, danger, info
  },
  size: {
    type: String,
    default: 'default' // medium, small, mini
  },
  effect: {
    type: String,
    default: 'light' // dark, plain, light
  },
  statusMap: {
    type: Object,
    default: () => ({
      '0': { text: '待处理', type: 'info' },
      '1': { text: '处理中', type: 'primary' },
      '2': { text: '已完成', type: 'success' },
      '3': { text: '已取消', type: 'warning' },
      '4': { text: '已拒绝', type: 'danger' }
    })
  }
})

const statusConfig = computed(() => {
  if (props.type) {
    return { text: props.status, type: props.type }
  }
  
  const config = props.statusMap[props.status]
  if (config) {
    return config
  }
  
  // 默认配置
  return {
    text: props.status,
    type: 'info'
  }
})

const tagType = computed(() => statusConfig.value.type)
const statusText = computed(() => statusConfig.value.text)

const customClass = computed(() => {
  const classes = ['status-tag']
  if (statusConfig.value.className) {
    classes.push(statusConfig.value.className)
  }
  return classes.join(' ')
})
</script>

<style scoped>
.status-tag {
  font-weight: 500;
  letter-spacing: 0.5px;
}

:deep(.el-tag) {
  border-radius: 12px;
  padding: 0 10px;
  height: 24px;
  line-height: 22px;
}
</style>