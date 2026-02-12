<template>
  <div ref="chartRef" :style="{ width, height }" class="pie-chart-container"></div>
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
  
  // 图表配置
  title: String,
  subtext: String,
  
  // 样式配置
  width: {
    type: String,
    default: '100%'
  },
  height: {
    type: String,
    default: '400px'
  },
  
  // 饼图类型
  chartType: {
    type: String,
    default: 'pie', // 'pie' | 'donut' | 'rose'
    validator: (value) => ['pie', 'donut', 'rose'].includes(value)
  },
  
  // 颜色配置
  colors: {
    type: Array,
    default: () => ['#5470c6', '#91cc75', '#fac858', '#ee6666', '#73c0de', '#3ba272', '#fc8452', '#9a60b4']
  },
  
  // 半径配置
  radius: {
    type: Array,
    default: () => ['40%', '70%']
  },
  
  // 是否显示标签
  showLabel: {
    type: Boolean,
    default: true
  },
  
  // 是否显示图例
  showLegend: {
    type: Boolean,
    default: true
  },
  
  // 图例位置
  legendPosition: {
    type: String,
    default: 'right',
    validator: (value) => ['top', 'bottom', 'left', 'right'].includes(value)
  },
  
  // 是否显示数值
  showValue: {
    type: Boolean,
    default: true
  },
  
  // 是否显示百分比
  showPercentage: {
    type: Boolean,
    default: true
  },
  
  // 是否可选中
  selectable: {
    type: Boolean,
    default: true
  },
  
  // 选中模式
  selectedMode: {
    type: String,
    default: 'single',
    validator: (value) => ['single', 'multiple'].includes(value)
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

// 获取半径配置
const getRadius = () => {
  if (props.chartType === 'donut') {
    return ['40%', '70%']
  } else if (props.chartType === 'rose') {
    return ['10%', '70%']
  }
  return ['0%', '75%']
}

// 获取玫瑰图角度配置
const getRoseType = () => {
  return props.chartType === 'rose' ? 'area' : null
}

// 格式化标签
const getLabelFormatter = () => {
  return (params) => {
    const { name, value, percent } = params
    let label = name
    
    if (props.showValue && props.showPercentage) {
      label += `\n${value} (${percent}%)`
    } else if (props.showValue) {
      label += `\n${value}`
    } else if (props.showPercentage) {
      label += `\n${percent}%`
    }
    
    return label
  }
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
      trigger: 'item',
      formatter: '{a} <br/>{b}: {c} ({d}%)',
      backgroundColor: 'rgba(50, 50, 50, 0.9)',
      borderColor: '#333',
      textStyle: {
        color: '#fff'
      }
    },
    legend: {
      show: props.showLegend,
      orient: props.legendPosition === 'left' || props.legendPosition === 'right' ? 'vertical' : 'horizontal',
      left: props.legendPosition === 'left' ? 'left' : 
            props.legendPosition === 'right' ? 'right' : 'center',
      top: props.legendPosition === 'top' ? 'top' : 
           props.legendPosition === 'bottom' ? 'bottom' : 'middle',
      textStyle: {
        color: '#606266'
      }
    },
    series: [
      {
        name: props.title || '数据',
        type: 'pie',
        radius: getRadius(),
        center: ['50%', '50%'],
        roseType: getRoseType(),
        data: props.data,
        itemStyle: {
          borderRadius: 6,
          borderColor: '#fff',
          borderWidth: 2
        },
        label: {
          show: props.showLabel,
          formatter: getLabelFormatter(),
          color: '#303133'
        },
        labelLine: {
          show: props.showLabel,
          length: 10,
          length2: 20
        },
        emphasis: {
          itemStyle: {
            shadowBlur: 10,
            shadowOffsetX: 0,
            shadowColor: 'rgba(0, 0, 0, 0.5)'
          },
          label: {
            show: true,
            fontWeight: 'bold'
          }
        },
        selectedMode: props.selectable ? props.selectedMode : false,
        animation: props.animation,
        animationDuration: props.animationDuration,
        animationEasing: 'cubicOut'
      }
    ],
    color: props.colors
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
watch(() => props.data, () => {
  updateChart()
}, { deep: true })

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
  dispose
})
</script>

<style scoped>
.pie-chart-container {
  position: relative;
}
</style>