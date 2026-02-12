<template>
  <div ref="chartRef" :style="{ width, height }" class="bar-chart-container"></div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, watch } from 'vue'
import * as echarts from 'echarts'

const props = defineProps({
  // 图表数据
  data: {
    type: Array,
    default: () => []
  },
  xAxisData: {
    type: Array,
    default: () => []
  },
  series: {
    type: Array,
    default: () => []
  },
  
  // 图表配置
  title: String,
  subtext: String,
  grid: {
    type: Object,
    default: () => ({
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true
    })
  },
  
  // 样式配置
  width: {
    type: String,
    default: '100%'
  },
  height: {
    type: String,
    default: '400px'
  },
  
  // 交互配置
  showTooltip: {
    type: Boolean,
    default: true
  },
  showLegend: {
    type: Boolean,
    default: true
  },
  showDataZoom: {
    type: Boolean,
    default: false
  },
  
  // 柱状图配置
  barWidth: {
    type: String,
    default: '60%'
  },
  barGap: {
    type: String,
    default: '10%'
  },
  
  // 颜色配置
  colors: {
    type: Array,
    default: () => ['#5470c6', '#91cc75', '#fac858', '#ee6666', '#73c0de', '#3ba272']
  },
  
  // 动画配置
  animation: {
    type: Boolean,
    default: true
  },
  animationDuration: {
    type: Number,
    default: 1000
  }
})

const emit = defineEmits(['click', 'legendselectchanged'])

const chartRef = ref(null)
let chartInstance = null

// 默认配置
const defaultOption = {
  backgroundColor: 'transparent',
  title: {
    text: props.title,
    subtext: props.subtext,
    left: 'center',
    textStyle: {
      color: '#303133',
      fontSize: 16,
      fontWeight: 'bold'
    },
    subtextStyle: {
      color: '#909399',
      fontSize: 12
    }
  },
  tooltip: {
    trigger: 'axis',
    axisPointer: {
      type: 'shadow'
    },
    backgroundColor: 'rgba(50, 50, 50, 0.9)',
    borderColor: '#333',
    textStyle: {
      color: '#fff'
    }
  },
  legend: {
    show: props.showLegend,
    type: 'scroll',
    bottom: 0,
    textStyle: {
      color: '#606266'
    }
  },
  grid: props.grid,
  xAxis: {
    type: 'category',
    data: props.xAxisData,
    axisLine: {
      lineStyle: {
        color: '#dcdfe6'
      }
    },
    axisLabel: {
      color: '#606266',
      rotate: props.xAxisData?.length > 6 ? 45 : 0,
      interval: props.xAxisData?.length > 10 ? 'auto' : 0
    },
    axisTick: {
      alignWithLabel: true
    }
  },
  yAxis: {
    type: 'value',
    axisLine: {
      lineStyle: {
        color: '#dcdfe6'
      }
    },
    axisLabel: {
      color: '#606266'
    },
    splitLine: {
      lineStyle: {
        color: '#ebeef5',
        type: 'dashed'
      }
    }
  },
  series: props.series.length > 0 ? props.series : [{
    name: '数据',
    type: 'bar',
    barWidth: props.barWidth,
    barGap: props.barGap,
    data: props.data,
    itemStyle: {
      color: props.colors[0],
      borderRadius: [2, 2, 0, 0]
    },
    emphasis: {
      itemStyle: {
        shadowColor: 'rgba(0, 0, 0, 0.5)',
        shadowBlur: 10
      }
    },
    animation: props.animation,
    animationDuration: props.animationDuration
  }],
  color: props.colors
}

// 初始化图表
const initChart = () => {
  if (!chartRef.value) return
  
  chartInstance = echarts.init(chartRef.value)
  updateChart()
  
  // 绑定事件
  chartInstance.on('click', (params) => {
    emit('click', params)
  })
  
  chartInstance.on('legendselectchanged', (params) => {
    emit('legendselectchanged', params)
  })
}

// 更新图表
const updateChart = () => {
  if (!chartInstance) return
  
  const option = {
    ...defaultOption,
    xAxis: {
      ...defaultOption.xAxis,
      data: props.xAxisData
    },
    series: props.series.length > 0 ? props.series : [{
      ...defaultOption.series[0],
      data: props.data
    }]
  }
  
  // 添加数据缩放
  if (props.showDataZoom && props.xAxisData.length > 10) {
    option.dataZoom = [
      {
        type: 'slider',
        show: true,
        xAxisIndex: [0],
        start: 0,
        end: 50
      },
      {
        type: 'inside',
        xAxisIndex: [0],
        start: 0,
        end: 50
      }
    ]
  }
  
  chartInstance.setOption(option, true)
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

// 监听数据变化
watch(() => [props.data, props.xAxisData, props.series], () => {
  updateChart()
}, { deep: true })

// 监听尺寸变化
watch(() => [props.width, props.height], () => {
  resize()
})

// 生命周期
onMounted(() => {
  initChart()
  window.addEventListener('resize', resize)
})

onUnmounted(() => {
  window.removeEventListener('resize', resize)
  dispose()
})

// 暴露方法
defineExpose({
  getInstance: () => chartInstance,
  resize,
  dispose,
  updateChart
})
</script>

<style scoped>
.bar-chart-container {
  position: relative;
}
</style>