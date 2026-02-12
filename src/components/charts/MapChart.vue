<template>
  <div ref="chartRef" :style="{ width, height }" class="map-chart-container"></div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, watch } from 'vue'
import * as echarts from 'echarts'
import 'echarts/map/js/china.js'

const props = defineProps({
  // 地图数据
  mapData: {
    type: Array,
    default: () => []
  },
  
  // 地图类型
  mapType: {
    type: String,
    default: 'china'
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
    default: '500px'
  },
  
  // 可视化类型
  visualMapType: {
    type: String,
    default: 'continuous', // 'continuous' | 'piecewise'
    validator: (value) => ['continuous', 'piecewise'].includes(value)
  },
  
  // 颜色配置
  colorRange: {
    type: Array,
    default: () => ['#e6f7ff', '#1890ff', '#0050b3']
  },
  
  // 是否显示标签
  showLabel: {
    type: Boolean,
    default: true
  },
  
  // 是否显示城市名称
  showCityName: {
    type: Boolean,
    default: true
  },
  
  // 是否可缩放平移
  roam: {
    type: Boolean,
    default: true
  },
  
  // 缩放控制
  zoom: {
    type: Number,
    default: 1
  },
  minZoom: {
    type: Number,
    default: 1
  },
  maxZoom: {
    type: Number,
    default: 10
  },
  
  // 地图中心点
  center: {
    type: Array,
    default: () => [105, 36]
  },
  
  // 动画配置
  animation: {
    type: Boolean,
    default: true
  }
})

const emit = defineEmits(['click', 'geoselectchanged'])

const chartRef = ref(null)
let chartInstance = null

// 获取地图配置
const getMapOption = () => {
  return {
    backgroundColor: 'transparent',
    title: {
      text: props.title,
      subtext: props.subtext,
      left: 'center',
      textStyle: {
        color: '#303133',
        fontSize: 18,
        fontWeight: 'bold'
      },
      subtextStyle: {
        color: '#909399',
        fontSize: 12
      }
    },
    tooltip: {
      trigger: 'item',
      formatter: function(params) {
        if (params.data) {
          return `${params.name}<br/>数值: ${params.data.value || 0}`
        }
        return params.name
      },
      backgroundColor: 'rgba(50, 50, 50, 0.9)',
      borderColor: '#333',
      textStyle: {
        color: '#fff'
      }
    },
    visualMap: {
      type: props.visualMapType,
      min: 0,
      max: 100,
      text: ['高', '低'],
      realtime: false,
      calculable: true,
      inRange: {
        color: props.colorRange
      },
      textStyle: {
        color: '#606266'
      },
      left: 'left',
      bottom: 'bottom'
    },
    geo: {
      map: props.mapType,
      roam: props.roam,
      zoom: props.zoom,
      center: props.center,
      label: {
        show: props.showCityName,
        color: '#303133',
        fontSize: 10
      },
      itemStyle: {
        areaColor: '#f3f3f3',
        borderColor: '#d9d9d9',
        borderWidth: 0.5
      },
      emphasis: {
        itemStyle: {
          areaColor: '#1890ff',
          borderColor: '#0050b3',
          borderWidth: 1
        },
        label: {
          show: true,
          color: '#fff',
          fontWeight: 'bold'
        }
      }
    },
    series: [
      {
        name: '数据',
        type: 'map',
        mapType: props.mapType,
        geoIndex: 0,
        data: props.mapData,
        roam: props.roam,
        label: {
          show: props.showLabel,
          formatter: '{b}',
          color: '#303133',
          fontSize: 10
        },
        itemStyle: {
          areaColor: '#f3f3f3',
          borderColor: '#d9d9d9',
          borderWidth: 0.5
        },
        emphasis: {
          itemStyle: {
            areaColor: '#1890ff',
            borderColor: '#0050b3',
            borderWidth: 1
          },
          label: {
            show: true,
            color: '#fff',
            fontWeight: 'bold'
          }
        },
        select: {
          itemStyle: {
            areaColor: '#fa541c',
            borderColor: '#d4380d'
          },
          label: {
            show: true,
            color: '#fff',
            fontWeight: 'bold'
          }
        },
        animation: props.animation
      }
    ]
  }
}

// 初始化图表
const initChart = () => {
  if (!chartRef.value) return
  
  // 注册地图
  if (!echarts.getMap(props.mapType)) {
    console.warn(`地图 ${props.mapType} 未注册`)
  }
  
  chartInstance = echarts.init(chartRef.value)
  updateChart()
  
  // 绑定事件
  chartInstance.on('click', (params) => {
    if (params.componentType === 'series') {
      emit('click', params)
    }
  })
  
  chartInstance.on('geoselectchanged', (params) => {
    emit('geoselectchanged', params)
  })
}

// 更新图表
const updateChart = () => {
  if (!chartInstance) return
  
  const option = getMapOption()
  
  // 计算最大值
  if (props.mapData.length > 0) {
    const values = props.mapData.map(item => item.value || 0)
    const max = Math.max(...values)
    option.visualMap.max = max > 0 ? max : 100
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
watch(() => props.mapData, () => {
  updateChart()
}, { deep: true })

// 监听地图类型变化
watch(() => props.mapType, () => {
  if (chartInstance) {
    chartInstance.dispose()
    initChart()
  }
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
.map-chart-container {
  position: relative;
}
</style>