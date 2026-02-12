<template>
  <el-form
    ref="formRef"
    :model="formModel"
    :label-width="labelWidth"
    :inline="inline"
    :size="size"
    class="search-form"
  >
    <el-row :gutter="gutter">
      <template v-for="item in items" :key="item.prop">
        <el-col :span="item.span || 6" :xs="24" :sm="12" :md="8" :lg="6">
          <el-form-item
            :label="item.label"
            :prop="item.prop"
            :rules="item.rules"
          >
            <!-- 动态组件渲染 -->
            <component
              :is="getComponent(item.type)"
              v-model="formModel[item.prop]"
              v-bind="item.props"
              v-on="item.events || {}"
              :placeholder="getPlaceholder(item)"
            >
              <!-- 选项渲染 -->
              <template v-if="item.options && item.type === 'select'">
                <el-option
                  v-for="option in item.options"
                  :key="option.value"
                  :label="option.label"
                  :value="option.value"
                  :disabled="option.disabled"
                />
              </template>
              
              <!-- 单选按钮组 -->
              <template v-else-if="item.options && item.type === 'radio'">
                <el-radio
                  v-for="option in item.options"
                  :key="option.value"
                  :label="option.value"
                >
                  {{ option.label }}
                </el-radio>
              </template>
              
              <!-- 多选框组 -->
              <template v-else-if="item.options && item.type === 'checkbox'">
                <el-checkbox
                  v-for="option in item.options"
                  :key="option.value"
                  :label="option.value"
                >
                  {{ option.label }}
                </el-checkbox>
              </template>
              
              <!-- 自定义插槽 -->
              <template v-if="item.slots">
                <template v-for="(_, slotName) in item.slots" :key="slotName">
                  <slot :name="slotName" />
                </template>
              </template>
            </component>
          </el-form-item>
        </el-col>
      </template>
      
      <!-- 操作按钮 -->
      <el-col :span="buttonSpan || 24" :xs="24">
        <div class="form-actions" :style="{ textAlign: buttonAlign }">
          <slot name="prepend-actions" />
          
          <el-button
            type="primary"
            :icon="Search"
            :loading="loading"
            @click="handleSearch"
          >
            {{ searchText }}
          </el-button>
          
          <el-button :icon="Refresh" @click="handleReset">
            {{ resetText }}
          </el-button>
          
          <el-button
            v-if="showExpand"
            type="primary"
            link
            @click="expanded = !expanded"
          >
            {{ expanded ? '收起' : '展开' }}
            <el-icon :class="{ 'expanded-icon': expanded }">
              <ArrowDown />
            </el-icon>
          </el-button>
          
          <slot name="append-actions" />
        </div>
      </el-col>
      
      <!-- 扩展区域 -->
      <div v-if="showExpand && expanded" class="expand-area">
        <slot name="expand" />
      </div>
    </el-row>
  </el-form>
</template>

<script setup>
import { ref, reactive, watch } from 'vue'
import { Search, Refresh, ArrowDown } from '@element-plus/icons-vue'

const props = defineProps({
  // 表单配置
  modelValue: {
    type: Object,
    required: true
  },
  items: {
    type: Array,
    required: true
  },
  
  // 布局配置
  inline: {
    type: Boolean,
    default: true
  },
  labelWidth: {
    type: String,
    default: '100px'
  },
  size: {
    type: String,
    default: 'default'
  },
  gutter: {
    type: Number,
    default: 20
  },
  
  // 按钮配置
  buttonSpan: Number,
  buttonAlign: {
    type: String,
    default: 'right'
  },
  searchText: {
    type: String,
    default: '搜索'
  },
  resetText: {
    type: String,
    default: '重置'
  },
  
  // 扩展配置
  showExpand: {
    type: Boolean,
    default: false
  },
  
  // 状态
  loading: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits([
  'update:modelValue',
  'search',
  'reset',
  'validate'
])

const formRef = ref()
const expanded = ref(false)

// 表单模型
const formModel = reactive({ ...props.modelValue })

// 监听props变化
watch(() => props.modelValue, (newVal) => {
  Object.assign(formModel, newVal)
}, { deep: true })

// 获取组件类型
const getComponent = (type) => {
  const componentMap = {
    input: 'el-input',
    select: 'el-select',
    date: 'el-date-picker',
    time: 'el-time-picker',
    datetime: 'el-date-picker',
    radio: 'el-radio-group',
    checkbox: 'el-checkbox-group',
    switch: 'el-switch',
    slider: 'el-slider',
    textarea: 'el-input',
    number: 'el-input-number',
    cascader: 'el-cascader',
    autocomplete: 'el-autocomplete'
  }
  
  return componentMap[type] || 'el-input'
}

// 获取placeholder
const getPlaceholder = (item) => {
  if (item.placeholder) {
    return item.placeholder
  }
  
  const placeholderMap = {
    input: `请输入${item.label}`,
    select: `请选择${item.label}`,
    date: `请选择${item.label}`,
    time: `请选择${item.label}`,
    datetime: `请选择${item.label}`,
    number: `请输入${item.label}`
  }
  
  return placeholderMap[item.type] || `请输入${item.label}`
}

// 处理搜索
const handleSearch = async () => {
  try {
    await formRef.value?.validate()
    emit('search', formModel)
  } catch (error) {
    console.error('表单验证失败:', error)
  }
}

// 处理重置
const handleReset = () => {
  formRef.value?.resetFields()
  emit('reset')
}

// 验证表单
const validate = () => {
  return formRef.value?.validate()
}

// 重置表单
const resetFields = () => {
  formRef.value?.resetFields()
}

// 清除验证
const clearValidate = () => {
  formRef.value?.clearValidate()
}

// 暴露方法
defineExpose({
  validate,
  resetFields,
  clearValidate
})
</script>

<style lang="scss" scoped>
.search-form {
  background: #fff;
  padding: 20px;
  border-radius: 4px;
  margin-bottom: 20px;
  
  .form-actions {
    display: flex;
    gap: 10px;
    align-items: center;
    flex-wrap: wrap;
    
    .expanded-icon {
      transform: rotate(180deg);
      transition: transform 0.3s;
    }
  }
  
  .expand-area {
    width: 100%;
    margin-top: 20px;
    padding-top: 20px;
    border-top: 1px solid #ebeef5;
  }
}

:deep(.el-form-item) {
  margin-bottom: 18px;
  
  .el-form-item__label {
    font-weight: normal;
  }
}

@media (max-width: 768px) {
  .search-form {
    .form-actions {
      justify-content: center;
    }
  }
}
</style>