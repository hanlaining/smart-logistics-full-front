<template>
  <div class="chart-card">
    <div class="chart-header">
      <div class="header-left">
        <span class="chart-title">{{ title }}</span>
        <el-tooltip v-if="tooltip" :content="tooltip" placement="top">
          <el-icon class="help-icon">
            <QuestionFilled />
          </el-icon>
        </el-tooltip>
      </div>
      <div class="header-right">
        <slot name="header-right"></slot>
      </div>
    </div>
    <div class="chart-body" ref="chartRef"></div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, watch, nextTick } from 'vue'
import * as echarts from 'echarts'
import { QuestionFilled } from '@element-plus/icons-vue'

const props = defineProps({
  title: {
    type: String,
    default: ''
  },
  tooltip: {
    type: String,
    default: ''
  },
  chartOptions: {
    type: Object,
    required: true
  },
  loading: {
    type: Boolean,
    default: false
  },
  theme: {
    type: String,
    default: 'light'
  }
})

const emit = defineEmits(['chart-click', 'chart-ready'])

const chartRef = ref(null)
let chartInstance = null

// 初始化图表
const initChart = () => {
  if (!chartRef.value) return
  
  chartInstance = echarts.init(chartRef.value, props.theme)
  
  // 设置默认选项
  const defaultOptions = {
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      top: '15%',
      containLabel: true
    },
    tooltip: {
      trigger: 'axis',
      backgroundColor: 'rgba(255, 255, 255, 0.9)',
      borderColor: '#ddd',
      borderWidth: 1,
      textStyle: {
        color: '#333'
      }
    },
    animation: true,
    animationDuration: 1000,
    animationEasing: 'cubicOut'
  }
  
  const options = {
    ...defaultOptions,
    ...props.chartOptions
  }
  
  chartInstance.setOption(options)
  
  // 绑定点击事件
  chartInstance.on('click', (params) => {
    emit('chart-click', params)
  })
  
  emit('chart-ready', chartInstance)
}

// 更新图表
const updateChart = (options) => {
  if (!chartInstance) return
  
  chartInstance.setOption(options, true)
}

// 重新计算图表大小
const resizeChart = () => {
  if (!chartInstance) return
  chartInstance.resize()
}

// 显示加载动画
const showLoading = () => {
  if (!chartInstance) return
  chartInstance.showLoading('default', {
    text: '加载中...',
    color: '#409eff',
    textColor: '#666',
    maskColor: 'rgba(255, 255, 255, 0.8)'
  })
}

// 隐藏加载动画
const hideLoading = () => {
  if (!chartInstance) return
  chartInstance.hideLoading()
}

// 监听窗口大小变化
const handleResize = () => {
  resizeChart()
}

onMounted(() => {
  nextTick(() => {
    initChart()
    window.addEventListener('resize', handleResize)
  })
})

onUnmounted(() => {
  if (chartInstance) {
    chartInstance.dispose()
    chartInstance = null
  }
  window.removeEventListener('resize', handleResize)
})

// 监听props变化
watch(
  () => props.chartOptions,
  (newOptions) => {
    if (chartInstance) {
      updateChart(newOptions)
    }
  },
  { deep: true }
)

watch(
  () => props.loading,
  (loading) => {
    if (loading) {
      showLoading()
    } else {
      hideLoading()
    }
  }
)

// 暴露方法给父组件
defineExpose({
  getChartInstance: () => chartInstance,
  resizeChart,
  updateChart,
  showLoading,
  hideLoading
})
</script>

<style scoped>
.chart-card {
  background: #fff;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
  transition: all 0.3s ease;
  height: 100%;
  display: flex;
  flex-direction: column;
}

.chart-card:hover {
  box-shadow: 0 5px 20px 0 rgba(0, 0, 0, 0.15);
}

.chart-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding-bottom: 10px;
  border-bottom: 1px solid #f0f0f0;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 8px;
}

.chart-title {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
}

.help-icon {
  color: #909399;
  cursor: help;
  font-size: 14px;
}

.help-icon:hover {
  color: #409eff;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 10px;
}

.chart-body {
  flex: 1;
  min-height: 300px;
  position: relative;
}
</style>