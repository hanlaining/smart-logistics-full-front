<template>
  <div ref="chartRef" :style="{ width: width, height: height }"></div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, watch } from 'vue'
import * as echarts from 'echarts'

const props = defineProps({
  // 图表配置
  option: {
    type: Object,
    required: true
  },
  // 尺寸
  width: {
    type: String,
    default: '100%'
  },
  height: {
    type: String,
    default: '400px'
  },
  // 主题
  theme: {
    type: String,
    default: ''
  },
  // 初始化配置
  initOptions: {
    type: Object,
    default: () => ({})
  },
  // 自动调整大小
  autoresize: {
    type: Boolean,
    default: true
  }
})

const emit = defineEmits(['click', 'dblclick', 'mouseover', 'mouseout', 'globalout'])

const chartRef = ref(null)
let chartInstance = null

// 初始化图表
const initChart = () => {
  if (!chartRef.value) return
  
  chartInstance = echarts.init(chartRef.value, props.theme, props.initOptions)
  
  // 设置图表选项
  chartInstance.setOption(props.option)
  
  // 绑定事件
  bindEvents()
}

// 绑定事件
const bindEvents = () => {
  if (!chartInstance) return
  
  const events = ['click', 'dblclick', 'mouseover', 'mouseout', 'globalout']
  
  events.forEach(event => {
    chartInstance.on(event, (params) => {
      emit(event, params)
    })
  })
}

// 调整大小
const resize = () => {
  if (chartInstance) {
    chartInstance.resize()
  }
}

// 清理
const dispose = () => {
  if (chartInstance) {
    chartInstance.dispose()
    chartInstance = null
  }
}

// 监听选项变化
watch(() => props.option, (newOption) => {
  if (chartInstance) {
    chartInstance.setOption(newOption, true)
  }
}, { deep: true })

// 监听尺寸变化
watch(() => [props.width, props.height], () => {
  resize()
})

// 生命周期
onMounted(() => {
  initChart()
  
  // 自动调整大小
  if (props.autoresize) {
    window.addEventListener('resize', resize)
  }
})

onUnmounted(() => {
  if (props.autoresize) {
    window.removeEventListener('resize', resize)
  }
  dispose()
})

// 暴露方法
defineExpose({
  getInstance: () => chartInstance,
  resize,
  dispose
})
</script>

<style scoped>
.chart-container {
  position: relative;
}
</style>