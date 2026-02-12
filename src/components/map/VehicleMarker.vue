<template>
  <div class="vehicle-marker-container">
    <!-- 车辆标记 -->
    <div
      ref="markerElement"
      class="vehicle-marker"
      :class="[
        vehicle.status,
        { selected: isSelected, pulsing: showPulse }
      ]"
      :style="markerStyle"
      @click="handleMarkerClick"
      @mouseenter="handleMouseEnter"
      @mouseleave="handleMouseLeave"
    >
      <!-- 脉冲光环 -->
      <div v-if="showPulse" class="pulse-ring"></div>
      
      <!-- 标记图标 -->
      <div class="marker-icon">
        <slot name="icon">
          <div class="default-icon">🚚</div>
        </slot>
      </div>
      
      <!-- 标记内容 -->
      <div class="marker-content">
        <!-- 车牌号 -->
        <div v-if="showPlate" class="license-plate">
          {{ vehicle.licensePlate || vehicle.name }}
        </div>
        
        <!-- 状态指示器 -->
        <div class="status-indicator" :class="vehicle.status"></div>
        
        <!-- 方向指示器 -->
        <div v-if="showDirection && vehicle.direction" class="direction-indicator">
          <div class="direction-arrow" :style="directionStyle"></div>
        </div>
        
        <!-- 速度显示 -->
        <div v-if="showSpeed && vehicle.speed" class="speed-display">
          {{ vehicle.speed }}km/h
        </div>
        
        <!-- 自定义内容插槽 -->
        <slot name="content"></slot>
      </div>
    </div>
    
    <!-- 信息窗口 -->
    <div
      v-if="showInfoWindow && isHovered"
      class="info-window"
      :style="infoWindowStyle"
    >
      <div class="info-window-header">
        <h4>{{ vehicle.name }}</h4>
        <el-tag
          :type="getStatusTagType(vehicle.status)"
          size="small"
        >
          {{ getStatusText(vehicle.status) }}
        </el-tag>
      </div>
      
      <div class="info-window-content">
        <div class="info-row">
          <span class="label">车牌号:</span>
          <span class="value">{{ vehicle.licensePlate || '未知' }}</span>
        </div>
        <div class="info-row">
          <span class="label">司机:</span>
          <span class="value">{{ vehicle.driver || '未知' }}</span>
        </div>
        <div class="info-row">
          <span class="label">速度:</span>
          <span class="value">{{ vehicle.speed || 0 }} km/h</span>
        </div>
        <div class="info-row">
          <span class="label">方向:</span>
          <span class="value">{{ vehicle.direction || '未知' }}</span>
        </div>
        <div class="info-row">
          <span class="label">位置:</span>
          <span class="value">{{ vehicle.address || '未知位置' }}</span>
        </div>
        <div class="info-row">
          <span class="label">更新时间:</span>
          <span class="value">{{ formatTime(vehicle.updateTime) }}</span>
        </div>
        
        <!-- 自定义信息插槽 -->
        <slot name="info"></slot>
      </div>
      
      <div class="info-window-actions">
        <el-button
          type="primary"
          size="small"
          @click="handleCenterClick"
        >
          定位
        </el-button>
        <el-button
          type="default"
          size="small"
          @click="handleTrackClick"
        >
          轨迹
        </el-button>
        <el-button
          type="primary"
          link
          size="small"
          @click="handleDetailClick"
        >
          详情
        </el-button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, reactive, onMounted, onUnmounted } from 'vue'

const props = defineProps({
  // 车辆数据
  vehicle: {
    type: Object,
    required: true,
    default: () => ({
      id: '',
      name: '车辆',
      licensePlate: '',
      driver: '',
      status: 'normal', // normal, warning, error, offline
      position: [0, 0],
      speed: 0,
      direction: '东',
      address: '',
      updateTime: Date.now()
    })
  },
  
  // 显示配置
  showPlate: {
    type: Boolean,
    default: true
  },
  showDirection: {
    type: Boolean,
    default: true
  },
  showSpeed: {
    type: Boolean,
    default: true
  },
  showInfoWindow: {
    type: Boolean,
    default: true
  },
  showPulse: {
    type: Boolean,
    default: false
  },
  
  // 样式配置
  markerSize: {
    type: Number,
    default: 40
  },
  markerColor: {
    type: String,
    default: ''
  },
  
  // 交互配置
  selectable: {
    type: Boolean,
    default: true
  },
  draggable: {
    type: Boolean,
    default: false
  },
  
  // 位置偏移
  offsetX: {
    type: Number,
    default: 0
  },
  offsetY: {
    type: Number,
    default: 0
  },
  
  // 是否被选中
  selected: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits([
  'click',
  'dblclick',
  'mouseenter',
  'mouseleave',
  'drag',
  'center',
  'track',
  'detail'
])

// 响应式数据
const markerElement = ref(null)
const isHovered = ref(false)
const isSelected = ref(props.selected)
const isDragging = ref(false)
const dragStartPos = reactive({ x: 0, y: 0 })

// 计算属性
const markerStyle = computed(() => {
  const size = props.markerSize
  const color = props.markerColor || getStatusColor(props.vehicle.status)
  
  return {
    width: `${size}px`,
    height: `${size}px`,
    backgroundColor: color,
    transform: `translate(${props.offsetX}px, ${props.offsetY}px)`,
    cursor: props.draggable ? 'move' : 'pointer'
  }
})

const infoWindowStyle = computed(() => {
  const size = props.markerSize
  return {
    top: `-${size + 10}px`,
    left: `50%`,
    transform: 'translateX(-50%)'
  }
})

const directionStyle = computed(() => {
  const directionMap = {
    '北': { transform: 'rotate(0deg)' },
    '东北': { transform: 'rotate(45deg)' },
    '东': { transform: 'rotate(90deg)' },
    '东南': { transform: 'rotate(135deg)' },
    '南': { transform: 'rotate(180deg)' },
    '西南': { transform: 'rotate(225deg)' },
    '西': { transform: 'rotate(270deg)' },
    '西北': { transform: 'rotate(315deg)' }
  }
  
  return directionMap[props.vehicle.direction] || directionMap['东']
})

// 获取状态颜色
const getStatusColor = (status) => {
  const colorMap = {
    normal: '#52c41a',    // 正常 - 绿色
    warning: '#faad14',   // 警告 - 黄色
    error: '#f5222d',     // 异常 - 红色
    offline: '#d9d9d9',   // 离线 - 灰色
    busy: '#1890ff',      // 忙碌 - 蓝色
    idle: '#722ed1'       // 空闲 - 紫色
  }
  
  return colorMap[status] || colorMap.normal
}

// 获取状态标签类型
const getStatusTagType = (status) => {
  const typeMap = {
    normal: 'success',
    warning: 'warning',
    error: 'danger',
    offline: 'info',
    busy: 'primary',
    idle: ''
  }
  
  return typeMap[status] || 'info'
}

// 获取状态文本
const getStatusText = (status) => {
  const textMap = {
    normal: '正常',
    warning: '警告',
    error: '异常',
    offline: '离线',
    busy: '忙碌',
    idle: '空闲'
  }
  
  return textMap[status] || '未知'
}

// 格式化时间
const formatTime = (timestamp) => {
  if (!timestamp) return '未知'
  
  const date = new Date(timestamp)
  const now = new Date()
  const diff = now - date
  
  // 如果是今天，显示时间
  if (date.toDateString() === now.toDateString()) {
    return date.toLocaleTimeString('zh-CN', { 
      hour12: false,
      hour: '2-digit',
      minute: '2-digit'
    })
  }
  
  // 如果是昨天
  const yesterday = new Date(now)
  yesterday.setDate(yesterday.getDate() - 1)
  if (date.toDateString() === yesterday.toDateString()) {
    return `昨天 ${date.getHours()}:${date.getMinutes().toString().padStart(2, '0')}`
  }
  
  // 显示日期
  return `${date.getMonth() + 1}-${date.getDate()} ${date.getHours()}:${date.getMinutes().toString().padStart(2, '0')}`
}

// 处理标记点击
const handleMarkerClick = (event) => {
  event.stopPropagation()
  
  if (props.selectable) {
    isSelected.value = !isSelected.value
  }
  
  emit('click', {
    vehicle: props.vehicle,
    event,
    selected: isSelected.value
  })
}

// 处理鼠标进入
const handleMouseEnter = () => {
  isHovered.value = true
  emit('mouseenter', props.vehicle)
}

// 处理鼠标离开
const handleMouseLeave = () => {
  isHovered.value = false
  emit('mouseleave', props.vehicle)
}

// 处理定位点击
const handleCenterClick = () => {
  emit('center', props.vehicle)
}

// 处理轨迹点击
const handleTrackClick = () => {
  emit('track', props.vehicle)
}

// 处理详情点击
const handleDetailClick = () => {
  emit('detail', props.vehicle)
}

// 拖拽相关
const handleDragStart = (event) => {
  if (!props.draggable) return
  
  event.preventDefault()
  isDragging.value = true
  
  dragStartPos.x = event.clientX
  dragStartPos.y = event.clientY
  
  document.addEventListener('mousemove', handleDragMove)
  document.addEventListener('mouseup', handleDragEnd)
}

const handleDragMove = (event) => {
  if (!isDragging.value) return
  
  const deltaX = event.clientX - dragStartPos.x
  const deltaY = event.clientY - dragStartPos.y
  
  emit('drag', {
    vehicle: props.vehicle,
    deltaX,
    deltaY,
    event
  })
}

const handleDragEnd = () => {
  isDragging.value = false
  document.removeEventListener('mousemove', handleDragMove)
  document.removeEventListener('mouseup', handleDragEnd)
}

// 监听props变化
watch(() => props.selected, (newVal) => {
  isSelected.value = newVal
})

// 生命周期
onMounted(() => {
  if (props.draggable && markerElement.value) {
    markerElement.value.addEventListener('mousedown', handleDragStart)
  }
})

onUnmounted(() => {
  if (props.draggable && markerElement.value) {
    markerElement.value.removeEventListener('mousedown', handleDragStart)
  }
  document.removeEventListener('mousemove', handleDragMove)
  document.removeEventListener('mouseup', handleDragEnd)
})
</script>

<style lang="scss" scoped>
.vehicle-marker-container {
  position: relative;
  display: inline-block;
}

.vehicle-marker {
  position: relative;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
  transition: all 0.3s;
  z-index: 100;
  
  &.normal {
    border: 2px solid #52c41a;
  }
  
  &.warning {
    border: 2px solid #faad14;
  }
  
  &.error {
    border: 2px solid #f5222d;
  }
  
  &.offline {
    border: 2px solid #d9d9d9;
  }
  
  &.busy {
    border: 2px solid #1890ff;
  }
  
  &.idle {
    border: 2px solid #722ed1;
  }
  
  &.selected {
    box-shadow: 0 0 0 3px rgba(24, 144, 255, 0.3);
    transform: scale(1.1);
    z-index: 200;
  }
  
  &.pulsing .pulse-ring {
    display: block;
  }
  
  &:hover {
    transform: scale(1.05);
    
    &.selected {
      transform: scale(1.15);
    }
  }
  
  .pulse-ring {
    display: none;
    position: absolute;
    top: -10px;
    left: -10px;
    width: calc(100% + 20px);
    height: calc(100% + 20px);
    border-radius: 50%;
    background: rgba(24, 144, 255, 0.2);
    animation: pulse 2s infinite;
    z-index: -1;
  }
  
  .marker-icon {
    position: relative;
    z-index: 2;
    
    .default-icon {
      font-size: 20px;
      line-height: 1;
    }
  }
  
  .marker-content {
    position: absolute;
    top: 100%;
    left: 50%;
    transform: translateX(-50%);
    white-space: nowrap;
    padding-top: 4px;
    
    .license-plate {
      background: rgba(0, 0, 0, 0.8);
      color: white;
      padding: 2px 6px;
      border-radius: 2px;
      font-size: 10px;
      font-weight: bold;
      margin-bottom: 4px;
    }
    
    .status-indicator {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      margin: 0 auto 4px;
      
      &.normal {
        background: #52c41a;
      }
      
      &.warning {
        background: #faad14;
      }
      
      &.error {
        background: #f5222d;
      }
      
      &.offline {
        background: #d9d9d9;
      }
    }
    
    .direction-indicator {
      .direction-arrow {
        width: 0;
        height: 0;
        border-left: 4px solid transparent;
        border-right: 4px solid transparent;
        border-bottom: 8px solid #666;
        margin: 0 auto;
      }
    }
    
    .speed-display {
      background: rgba(0, 0, 0, 0.6);
      color: white;
      padding: 1px 4px;
      border-radius: 2px;
      font-size: 9px;
      margin-top: 2px;
    }
  }
}

.info-window {
  position: absolute;
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.15);
  min-width: 240px;
  z-index: 1000;
  
  .info-window-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 12px 15px;
    border-bottom: 1px solid #ebeef5;
    
    h4 {
      margin: 0;
      color: #303133;
      font-size: 14px;
      font-weight: bold;
    }
  }
  
  .info-window-content {
    padding: 15px;
    
    .info-row {
      display: flex;
      justify-content: space-between;
      margin-bottom: 8px;
      font-size: 12px;
      
      &:last-child {
        margin-bottom: 0;
      }
      
      .label {
        color: #666;
      }
      
      .value {
        color: #303133;
        font-weight: 500;
        text-align: right;
        max-width: 60%;
        word-break: break-all;
      }
    }
  }
  
  .info-window-actions {
    display: flex;
    gap: 8px;
    padding: 12px 15px;
    border-top: 1px solid #ebeef5;
    
    .el-button {
      flex: 1;
    }
  }
  
  // 三角形箭头
  &::before {
    content: '';
    position: absolute;
    bottom: -8px;
    left: 50%;
    transform: translateX(-50%);
    width: 0;
    height: 0;
    border-left: 8px solid transparent;
    border-right: 8px solid transparent;
    border-top: 8px solid white;
    filter: drop-shadow(0 2px 2px rgba(0, 0, 0, 0.1));
  }
}

@keyframes pulse {
  0% {
    transform: scale(0.8);
    opacity: 0.7;
  }
  70% {
    transform: scale(1.2);
    opacity: 0;
  }
  100% {
    transform: scale(1.2);
    opacity: 0;
  }
}
</style>