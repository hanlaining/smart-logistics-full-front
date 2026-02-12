<template>
  <div class="track-playback-container">
    <!-- 播放控制面板 -->
    <div class="playback-controls">
      <div class="control-header">
        <h3>轨迹回放</h3>
        <div class="control-actions">
          <el-button-group>
            <el-button
              :type="isPlaying ? 'primary' : 'default'"
              :icon="isPlaying ? VideoPause : VideoPlay"
              @click="togglePlay"
              size="small"
            />
            <el-button
              :icon="RefreshLeft"
              @click="resetPlayback"
              size="small"
            />
            <el-button
              :icon="FullScreen"
              @click="toggleFullscreen"
              size="small"
            />
          </el-button-group>
        </div>
      </div>
      
      <!-- 进度控制 -->
      <div class="progress-control">
        <div class="progress-info">
          <span class="time">{{ formatTime(currentTime) }}</span>
          <span class="total-time">{{ formatTime(totalTime) }}</span>
        </div>
        <el-slider
          v-model="currentProgress"
          :min="0"
          :max="100"
          :step="0.1"
          :show-tooltip="false"
          @input="handleSliderChange"
        />
      </div>
      
      <!-- 速度控制 -->
      <div class="speed-control">
        <span class="label">播放速度:</span>
        <el-select
          v-model="playbackSpeed"
          size="small"
          style="width: 100px;"
        >
          <el-option label="0.5x" value="0.5" />
          <el-option label="1x" value="1" />
          <el-option label="2x" value="2" />
          <el-option label="5x" value="5" />
          <el-option label="10x" value="10" />
        </el-select>
      </div>
      
      <!-- 轨迹信息 -->
      <div class="track-info">
        <div class="info-item">
          <span class="label">起点:</span>
          <span class="value">{{ startAddress || '未知' }}</span>
        </div>
        <div class="info-item">
          <span class="label">终点:</span>
          <span class="value">{{ endAddress || '未知' }}</span>
        </div>
        <div class="info-item">
          <span class="label">总距离:</span>
          <span class="value">{{ totalDistance }} km</span>
        </div>
        <div class="info-item">
          <span class="label">总时间:</span>
          <span class="value">{{ formatDuration(totalTime) }}</span>
        </div>
        <div class="info-item">
          <span class="label">当前位置:</span>
          <span class="value">{{ currentAddress || '未知' }}</span>
        </div>
      </div>
      
      <!-- 关键点列表 -->
      <div class="waypoints-list">
        <div class="list-header">
          <h4>途经点</h4>
          <el-button
            type="primary"
            link
            size="small"
            @click="showAllWaypoints = !showAllWaypoints"
          >
            {{ showAllWaypoints ? '收起' : '展开' }}
          </el-button>
        </div>
        <div class="waypoints-content" :class="{ expanded: showAllWaypoints }">
          <div
            v-for="(point, index) in waypoints"
            :key="index"
            class="waypoint-item"
            :class="{ active: currentWaypointIndex === index }"
            @click="jumpToWaypoint(index)"
          >
            <div class="waypoint-marker">
              <div class="marker-number">{{ index + 1 }}</div>
            </div>
            <div class="waypoint-info">
              <div class="waypoint-time">{{ formatTime(point.timestamp) }}</div>
              <div class="waypoint-address">{{ point.address || '未知位置' }}</div>
              <div class="waypoint-speed">速度: {{ point.speed || 0 }} km/h</div>
            </div>
          </div>
        </div>
      </div>
    </div>
    
    <!-- 地图容器 -->
    <div class="map-container">
      <div ref="mapContainer" class="map" @click="handleMapClick"></div>
      
      <!-- 当前信息展示 -->
      <div v-if="currentPoint" class="current-info-card">
        <div class="info-card-header">
          <h4>当前位置信息</h4>
          <el-button
            type="primary"
            link
            size="small"
            :icon="Close"
            @click="currentPoint = null"
          />
        </div>
        <div class="info-card-content">
          <div class="info-row">
            <span class="label">时间:</span>
            <span class="value">{{ formatTime(currentPoint.timestamp) }}</span>
          </div>
          <div class="info-row">
            <span class="label">位置:</span>
            <span class="value">{{ currentPoint.address || '未知位置' }}</span>
          </div>
          <div class="info-row">
            <span class="label">速度:</span>
            <span class="value">{{ currentPoint.speed || 0 }} km/h</span>
          </div>
          <div class="info-row">
            <span class="label">方向:</span>
            <span class="value">{{ currentPoint.direction || '未知' }}</span>
          </div>
          <div class="info-row">
            <span class="label">进度:</span>
            <span class="value">{{ currentProgress.toFixed(1) }}%</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, onUnmounted } from 'vue'
import AMapLoader from '@amap/amap-jsapi-loader'
import {
  VideoPlay,
  VideoPause,
  RefreshLeft,
  FullScreen,
  Close
} from '@element-plus/icons-vue'

const props = defineProps({
  // 轨迹数据
  trackPoints: {
    type: Array,
    default: () => []
  },
  
  // 地图配置
  mapOptions: {
    type: Object,
    default: () => ({
      zoom: 13,
      center: [116.397428, 39.90923]
    })
  },
  
  // 车辆信息
  vehicleInfo: {
    type: Object,
    default: () => ({
      name: '配送车辆',
      licensePlate: '未知',
      driver: '未知司机'
    })
  },
  
  // 播放配置
  autoPlay: {
    type: Boolean,
    default: false
  },
  playSpeed: {
    type: Number,
    default: 1
  }
})

const emit = defineEmits([
  'play',
  'pause',
  'reset',
  'progress-change',
  'waypoint-click'
])

// 地图实例
let map = null
let AMap = null

// 响应式数据
const mapContainer = ref(null)
const isPlaying = ref(props.autoPlay)
const playbackSpeed = ref(props.playSpeed.toString())
const currentProgress = ref(0)
const currentWaypointIndex = ref(0)
const showAllWaypoints = ref(false)
const currentPoint = ref(null)

// 轨迹数据
const trackData = reactive({
  points: [],
  polyline: null,
  markers: [],
  infoWindow: null
})

// 计算属性
const currentTime = computed(() => {
  if (trackData.points.length === 0) return 0
  const index = Math.floor((currentProgress.value / 100) * (trackData.points.length - 1))
  return trackData.points[index]?.timestamp || 0
})

const totalTime = computed(() => {
  if (trackData.points.length === 0) return 0
  return trackData.points[trackData.points.length - 1]?.timestamp || 0
})

const totalDistance = computed(() => {
  if (trackData.points.length < 2) return 0
  
  let distance = 0
  for (let i = 1; i < trackData.points.length; i++) {
    const p1 = trackData.points[i - 1]
    const p2 = trackData.points[i]
    if (p1.position && p2.position) {
      distance += calculateDistance(p1.position, p2.position)
    }
  }
  
  return distance.toFixed(2)
})

const startAddress = computed(() => {
  return trackData.points[0]?.address || '未知'
})

const endAddress = computed(() => {
  return trackData.points[trackData.points.length - 1]?.address || '未知'
})

const currentAddress = computed(() => {
  return currentPoint.value?.address || '未知'
})

const waypoints = computed(() => {
  // 提取关键点（每隔10个点取一个，或特殊事件点）
  const keyPoints = []
  trackData.points.forEach((point, index) => {
    if (index % 10 === 0 || point.isKeyPoint) {
      keyPoints.push(point)
    }
  })
  return keyPoints
})

// 播放定时器
let playbackTimer = null

// 初始化地图
const initMap = async () => {
  try {
    AMap = await AMapLoader.load({
      key: import.meta.env.VITE_AMAP_KEY,
      version: import.meta.env.VITE_AMAP_VERSION || '2.0',
      plugins: [
        'AMap.ToolBar',
        'AMap.Scale',
        'AMap.Geocoder',
        'AMap.Marker',
        'AMap.Polyline',
        'AMap.InfoWindow'
      ]
    })
    
    map = new AMap.Map(mapContainer.value, {
      ...props.mapOptions,
      viewMode: '3D'
    })
    
    // 添加控件
    map.addControl(new AMap.ToolBar())
    map.addControl(new AMap.Scale())
    
    // 加载轨迹数据
    loadTrackData()
  } catch (error) {
    console.error('地图加载失败:', error)
  }
}

// 加载轨迹数据
const loadTrackData = () => {
  if (!AMap) return
  
  // 使用props数据或模拟数据
  const points = props.trackPoints.length > 0 ? props.trackPoints : generateMockTrackData()
  trackData.points = points
  
  // 绘制轨迹
  drawTrack()
  
  // 如果自动播放，开始播放
  if (props.autoPlay) {
    startPlayback()
  }
}

// 生成模拟轨迹数据
const generateMockTrackData = () => {
  const points = []
  const startTime = Date.now() - 3600000 // 1小时前
  const interval = 60000 // 1分钟间隔
  
  // 模拟从北京到天津的轨迹
  const route = [
    [116.397428, 39.90923], // 北京
    [116.407428, 39.91923],
    [116.417428, 39.92923],
    [116.427428, 39.93923],
    [116.437428, 39.94923],
    [117.20, 39.13], // 天津
  ]
  
  // 在路线上生成点
  for (let i = 0; i < route.length; i++) {
    const progress = i / (route.length - 1)
    points.push({
      position: route[i],
      timestamp: startTime + progress * 3600000,
      speed: 60 + Math.random() * 40,
      direction: '东',
      address: i === 0 ? '北京市' : i === route.length - 1 ? '天津市' : `途经点${i + 1}`,
      isKeyPoint: i === 0 || i === route.length - 1
    })
  }
  
  return points
}

// 绘制轨迹
const drawTrack = () => {
  if (!map || trackData.points.length === 0) return
  
  // 清理之前的覆盖物
  clearOverlays()
  
  // 创建轨迹线
  const path = trackData.points.map(point => point.position)
  trackData.polyline = new AMap.Polyline({
    path: path,
    strokeColor: '#1890ff',
    strokeWeight: 4,
    strokeOpacity: 0.8,
    lineJoin: 'round',
    lineCap: 'round'
  })
  trackData.polyline.setMap(map)
  
  // 创建起点和终点标记
  if (trackData.points.length > 0) {
    // 起点
    const startMarker = createMarker(
      trackData.points[0].position,
      '起点',
      '#52c41a',
      '🏁'
    )
    
    // 终点
    const endMarker = createMarker(
      trackData.points[trackData.points.length - 1].position,
      '终点',
      '#f5222d',
      '🎯'
    )
    
    trackData.markers.push(startMarker, endMarker)
  }
  
  // 调整地图视野
  if (path.length > 0) {
    map.setFitView()
  }
}

// 创建标记
const createMarker = (position, title, color, emoji) => {
  const marker = new AMap.Marker({
    position: position,
    title: title
  })
  
  const content = `
    <div class="custom-marker" style="background: ${color};">
      <div class="marker-icon">${emoji}</div>
      <div class="marker-title">${title}</div>
    </div>
  `
  
  marker.setContent(content)
  marker.setMap(map)
  
  // 点击事件
  marker.on('click', () => {
    showInfoWindow(marker, title)
  })
  
  return marker
}

// 显示信息窗口
const showInfoWindow = (marker, content) => {
  if (trackData.infoWindow) {
    trackData.infoWindow.close()
  }
  
  trackData.infoWindow = new AMap.InfoWindow({
    content: content,
    offset: new AMap.Pixel(0, -30)
  })
  
  trackData.infoWindow.open(map, marker.getPosition())
}

// 清理覆盖物
const clearOverlays = () => {
  if (trackData.polyline) {
    map.remove(trackData.polyline)
    trackData.polyline = null
  }
  
  trackData.markers.forEach(marker => {
    map.remove(marker)
  })
  trackData.markers = []
  
  if (trackData.infoWindow) {
    trackData.infoWindow.close()
    trackData.infoWindow = null
  }
}

// 开始播放
const startPlayback = () => {
  if (isPlaying.value || trackData.points.length === 0) return
  
  isPlaying.value = true
  emit('play')
  
  const totalPoints = trackData.points.length
  const totalDuration = totalTime.value - trackData.points[0].timestamp
  
  playbackTimer = setInterval(() => {
    const newProgress = currentProgress.value + (playbackSpeed.value / totalDuration * 1000 / 60)
    
    if (newProgress >= 100) {
      currentProgress.value = 100
      pausePlayback()
      updateCurrentPoint()
    } else {
      currentProgress.value = newProgress
      updateCurrentPoint()
    }
    
    emit('progress-change', currentProgress.value)
  }, 16) // 约60fps
}

// 暂停播放
const pausePlayback = () => {
  if (!isPlaying.value) return
  
  isPlaying.value = false
  clearInterval(playbackTimer)
  playbackTimer = null
  emit('pause')
}

// 切换播放状态
const togglePlay = () => {
  if (isPlaying.value) {
    pausePlayback()
  } else {
    startPlayback()
  }
}

// 重置回放
const resetPlayback = () => {
  pausePlayback()
  currentProgress.value = 0
  currentWaypointIndex.value = 0
  currentPoint.value = null
  emit('reset')
  
  // 清除当前标记
  if (trackData.currentMarker) {
    map.remove(trackData.currentMarker)
    trackData.currentMarker = null
  }
}

// 跳转到关键点
const jumpToWaypoint = (index) => {
  if (index < 0 || index >= waypoints.value.length) return
  
  const waypoint = waypoints.value[index]
  const progress = (waypoint.timestamp - trackData.points[0].timestamp) / 
                  (trackData.points[trackData.points.length - 1].timestamp - trackData.points[0].timestamp) * 100
  
  currentProgress.value = progress
  currentWaypointIndex.value = index
  updateCurrentPoint()
  emit('waypoint-click', waypoint)
}

// 更新当前点
const updateCurrentPoint = () => {
  if (trackData.points.length === 0) return
  
  const index = Math.floor((currentProgress.value / 100) * (trackData.points.length - 1))
  const clampedIndex = Math.min(index, trackData.points.length - 1)
  const point = trackData.points[clampedIndex]
  
  currentPoint.value = point
  
  // 更新地图上的当前位置标记
  updateCurrentMarker(point.position)
  
  // 更新当前关键点索引
  const waypointIndex = waypoints.value.findIndex(wp => wp.timestamp === point.timestamp)
  if (waypointIndex !== -1) {
    currentWaypointIndex.value = waypointIndex
  }
  
  // 居中显示当前位置
  if (map && point.position) {
    map.setCenter(point.position)
  }
}

// 更新当前位置标记
const updateCurrentMarker = (position) => {
  if (!map || !position) return
  
  // 移除旧标记
  if (trackData.currentMarker) {
    map.remove(trackData.currentMarker)
  }
  
  // 创建新标记
  trackData.currentMarker = new AMap.Marker({
    position: position,
    title: '当前位置'
  })
  
  const content = `
    <div class="current-position-marker">
      <div class="pulse-ring"></div>
      <div class="marker-icon">🚚</div>
    </div>
  `
  
  trackData.currentMarker.setContent(content)
  trackData.currentMarker.setMap(map)
}

// 处理滑块变化
const handleSliderChange = (value) => {
  const wasPlaying = isPlaying.value
  if (wasPlaying) {
    pausePlayback()
  }
  
  currentProgress.value = value
  updateCurrentPoint()
  
  if (wasPlaying) {
    startPlayback()
  }
}

// 计算两点间距离
const calculateDistance = (point1, point2) => {
  const R = 6371 // 地球半径，单位km
  const dLat = (point2[1] - point1[1]) * Math.PI / 180
  const dLon = (point2[0] - point1[0]) * Math.PI / 180
  const a = 
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(point1[1] * Math.PI / 180) * Math.cos(point2[1] * Math.PI / 180) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2)
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  return R * c
}

// 格式化时间
const formatTime = (timestamp) => {
  if (!timestamp) return '--:--'
  const date = new Date(timestamp)
  return date.toLocaleTimeString('zh-CN', { 
    hour12: false,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  })
}

// 格式化时长
const formatDuration = (milliseconds) => {
  if (!milliseconds) return '0分钟'
  
  const hours = Math.floor(milliseconds / 3600000)
  const minutes = Math.floor((milliseconds % 3600000) / 60000)
  const seconds = Math.floor((milliseconds % 60000) / 1000)
  
  if (hours > 0) {
    return `${hours}小时${minutes}分钟`
  } else if (minutes > 0) {
    return `${minutes}分钟${seconds}秒`
  } else {
    return `${seconds}秒`
  }
}

// 切换全屏
const toggleFullscreen = () => {
  const container = document.querySelector('.track-playback-container')
  if (!document.fullscreenElement) {
    container.requestFullscreen?.()
  } else {
    document.exitFullscreen?.()
  }
}

// 处理地图点击
const handleMapClick = (e) => {
  // 可以添加地图点击事件处理
  console.log('地图点击:', e.lnglat)
}

onMounted(() => {
  initMap()
})

onUnmounted(() => {
  pausePlayback()
  if (map) {
    map.destroy()
  }
})
</script>

<style lang="scss" scoped>
.track-playback-container {
  display: grid;
  grid-template-columns: 300px 1fr;
  gap: 20px;
  height: 600px;
  
  @media (max-width: 1200px) {
    grid-template-columns: 1fr;
    height: auto;
  }
}

.playback-controls {
  background: white;
  border-radius: 8px;
  padding: 20px;
  display: flex;
  flex-direction: column;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
  overflow-y: auto;
  
  .control-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20px;
    
    h3 {
      margin: 0;
      color: #1a237e;
      font-size: 18px;
    }
  }
  
  .progress-control {
    margin: 20px 0;
    
    .progress-info {
      display: flex;
      justify-content: space-between;
      margin-bottom: 10px;
      font-size: 12px;
      color: #666;
    }
  }
  
  .speed-control {
    display: flex;
    align-items: center;
    gap: 10px;
    margin-bottom: 20px;
    
    .label {
      color: #666;
      font-size: 14px;
    }
  }
  
  .track-info {
    background: #f8f9fa;
    border-radius: 6px;
    padding: 15px;
    margin-bottom: 20px;
    
    .info-item {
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
  
  .waypoints-list {
    .list-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 10px;
      
      h4 {
        margin: 0;
        color: #303133;
        font-size: 14px;
      }
    }
    
    .waypoints-content {
      max-height: 150px;
      overflow-y: auto;
      transition: max-height 0.3s;
      
      &.expanded {
        max-height: 300px;
      }
      
      .waypoint-item {
        display: flex;
        align-items: center;
        padding: 10px;
        border-radius: 6px;
        margin-bottom: 8px;
        cursor: pointer;
        transition: all 0.2s;
        border: 1px solid #ebeef5;
        
        &:hover {
          background: #f5f7fa;
          border-color: #dcdfe6;
        }
        
        &.active {
          background: #e6f7ff;
          border-color: #1890ff;
          
          .waypoint-marker {
            background: #1890ff;
            color: white;
          }
        }
        
        .waypoint-marker {
          width: 32px;
          height: 32px;
          border-radius: 50%;
          background: #f0f0f0;
          display: flex;
          align-items: center;
          justify-content: center;
          margin-right: 12px;
          flex-shrink: 0;
          
          .marker-number {
            font-size: 12px;
            font-weight: bold;
            color: #666;
          }
        }
        
        .waypoint-info {
          flex: 1;
          
          .waypoint-time {
            font-size: 12px;
            color: #1890ff;
            margin-bottom: 2px;
          }
          
          .waypoint-address {
            font-size: 12px;
            color: #303133;
            margin-bottom: 2px;
            display: -webkit-box;
            -webkit-line-clamp: 2;
            -webkit-box-orient: vertical;
            overflow: hidden;
          }
          
          .waypoint-speed {
            font-size: 11px;
            color: #666;
          }
        }
      }
    }
  }
}

.map-container {
  position: relative;
  border-radius: 8px;
  overflow: hidden;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
  
  .map {
    width: 100%;
    height: 100%;
  }
  
  .current-info-card {
    position: absolute;
    top: 20px;
    right: 20px;
    width: 280px;
    background: white;
    border-radius: 8px;
    box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
    z-index: 1000;
    
    .info-card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 15px;
      border-bottom: 1px solid #ebeef5;
      
      h4 {
        margin: 0;
        color: #303133;
        font-size: 14px;
      }
    }
    
    .info-card-content {
      padding: 15px;
      
      .info-row {
        display: flex;
        justify-content: space-between;
        margin-bottom: 10px;
        
        &:last-child {
          margin-bottom: 0;
        }
        
        .label {
          color: #666;
          font-size: 12px;
        }
        
        .value {
          color: #303133;
          font-size: 12px;
          font-weight: 500;
          text-align: right;
          max-width: 60%;
          word-break: break-all;
        }
      }
    }
  }
}

.custom-marker {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 4px 8px;
  border-radius: 4px;
  color: white;
  font-size: 12px;
  white-space: nowrap;
  
  .marker-icon {
    font-size: 16px;
    margin-bottom: 2px;
  }
  
  .marker-title {
    font-weight: bold;
  }
}

.current-position-marker {
  position: relative;
  
  .pulse-ring {
    position: absolute;
    top: -10px;
    left: -10px;
    width: 40px;
    height: 40px;
    border-radius: 50%;
    background: rgba(24, 144, 255, 0.3);
    animation: pulse 2s infinite;
  }
  
  .marker-icon {
    position: relative;
    font-size: 24px;
    z-index: 1;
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

@media (max-width: 1200px) {
  .track-playback-container {
    height: 800px;
  }
  
  .playback-controls {
    order: 2;
  }
  
  .map-container {
    order: 1;
    height: 400px;
  }
}
</style>