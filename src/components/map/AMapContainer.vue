<template>
  <div class="amap-container">
    <!-- 地图容器 -->
    <div ref="mapContainer" class="map-wrapper"></div>
    
    <!-- 地图控制工具栏 -->
    <div v-if="showControls" class="map-controls">
      <el-card class="control-card" shadow="hover">
        <!-- 缩放控制 -->
        <div class="control-group">
          <div class="control-title">地图控制</div>
          <div class="control-buttons">
            <el-button-group>
              <el-tooltip content="放大" placement="left">
                <el-button :icon="ZoomIn" @click="zoomIn" size="small" />
              </el-tooltip>
              <el-tooltip content="缩小" placement="left">
                <el-button :icon="ZoomOut" @click="zoomOut" size="small" />
              </el-tooltip>
              <el-tooltip content="定位" placement="left">
                <el-button :icon="Location" @click="locateCenter" size="small" />
              </el-tooltip>
              <el-tooltip content="刷新" placement="left">
                <el-button :icon="Refresh" @click="refreshMap" size="small" />
              </el-tooltip>
            </el-button-group>
          </div>
        </div>
        
        <!-- 图层控制 -->
        <div class="control-group">
          <div class="control-title">图层控制</div>
          <div class="layer-controls">
            <el-switch
              v-model="showTraffic"
              active-text="实时路况"
              size="small"
              @change="toggleTraffic"
            />
            <el-switch
              v-model="showHeatmap"
              active-text="热力图"
              size="small"
              @change="toggleHeatmap"
            />
            <el-switch
              v-model="showBuildings"
              active-text="3D建筑"
              size="small"
              @change="toggleBuildings"
            />
          </div>
        </div>
        
        <!-- 地图类型 -->
        <div class="control-group">
          <div class="control-title">地图类型</div>
          <div class="map-type-controls">
            <el-radio-group v-model="mapType" size="small" @change="changeMapType">
              <el-radio-button label="normal">标准</el-radio-button>
              <el-radio-button label="satellite">卫星</el-radio-button>
              <el-radio-button label="dark">深色</el-radio-button>
            </el-radio-group>
          </div>
        </div>
        
        <!-- 位置信息 -->
        <div v-if="currentPosition" class="control-group">
          <div class="control-title">当前位置</div>
          <div class="position-info">
            <div class="info-item">
              <span class="label">经度:</span>
              <span class="value">{{ currentPosition.lng.toFixed(6) }}</span>
            </div>
            <div class="info-item">
              <span class="label">纬度:</span>
              <span class="value">{{ currentPosition.lat.toFixed(6) }}</span>
            </div>
            <div class="info-item">
              <span class="label">缩放:</span>
              <span class="value">{{ currentZoom.toFixed(1) }}</span>
            </div>
            <div v-if="currentAddress" class="info-item">
              <span class="label">地址:</span>
              <span class="value address">{{ currentAddress }}</span>
            </div>
          </div>
        </div>
      </el-card>
    </div>
    
    <!-- 地图坐标显示 -->
    <div v-if="showCoordinate" class="coordinate-display">
      <div class="coordinate-info">
        <span class="label">坐标:</span>
        <span class="value">{{ cursorLng.toFixed(6) }}, {{ cursorLat.toFixed(6) }}</span>
      </div>
    </div>
    
    <!-- 测量工具 -->
    <div v-if="showMeasure" class="measure-tools">
      <el-card class="measure-card" shadow="hover">
        <template #header>
          <div class="measure-header">
            <span>测量工具</span>
            <el-button type="primary" link :icon="Close" @click="closeMeasure" />
          </div>
        </template>
        
        <div class="measure-content">
          <el-button-group>
            <el-tooltip content="距离测量" placement="top">
              <el-button
                :type="measureMode === 'distance' ? 'primary' : 'default'"
                @click="startDistanceMeasure"
                size="small"
              >
                <el-icon><Scale /></el-icon>
              </el-button>
            </el-tooltip>
            <el-tooltip content="面积测量" placement="top">
              <el-button
                :type="measureMode === 'area' ? 'primary' : 'default'"
                @click="startAreaMeasure"
                size="small"
              >
                <el-icon><Grid /></el-icon>
              </el-button>
            </el-tooltip>
            <el-button @click="clearMeasure" size="small">
              <el-icon><Delete /></el-icon>
            </el-button>
          </el-button-group>
          
          <div v-if="measureResult" class="measure-result">
            <div v-if="measureMode === 'distance'" class="result-item">
              <span class="label">距离:</span>
              <span class="value">{{ measureResult.distance.toFixed(2) }} 米</span>
            </div>
            <div v-if="measureMode === 'area'" class="result-item">
              <span class="label">面积:</span>
              <span class="value">{{ measureResult.area.toFixed(2) }} 平方米</span>
            </div>
          </div>
        </div>
      </el-card>
    </div>
    
    <!-- 搜索框 -->
    <div v-if="showSearch" class="search-box">
      <el-card class="search-card" shadow="hover">
        <div class="search-content">
          <el-autocomplete
            v-model="searchKeyword"
            :fetch-suggestions="querySearch"
            placeholder="请输入地址或地名"
            @select="handleSearchSelect"
            clearable
            size="small"
            class="search-input"
          >
            <template #prefix>
              <el-icon><Search /></el-icon>
            </template>
          </el-autocomplete>
          
          <el-button
            type="primary"
            :icon="Search"
            @click="handleSearch"
            size="small"
          >
            搜索
          </el-button>
        </div>
        
        <div v-if="searchResults.length > 0" class="search-results">
          <div
            v-for="(result, index) in searchResults"
            :key="index"
            class="search-result-item"
            @click="selectSearchResult(result)"
          >
            <div class="result-title">{{ result.name }}</div>
            <div class="result-address">{{ result.address }}</div>
          </div>
        </div>
      </el-card>
    </div>
    
    <!-- 全屏切换按钮 -->
    <div class="fullscreen-toggle">
      <el-tooltip :content="isFullscreen ? '退出全屏' : '全屏'" placement="left">
        <el-button
          :icon="isFullscreen ? FullScreenExit : FullScreen"
          circle
          size="small"
          @click="toggleFullscreen"
        />
      </el-tooltip>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, onUnmounted, watch } from 'vue'
import AMapLoader from '@amap/amap-jsapi-loader'
import {
  ZoomIn,
  ZoomOut,
  Location,
  Refresh,
  Close,
  Search,
  Scale,
  Grid,
  Delete,
  FullScreen,
  FullScreenExit
} from '@element-plus/icons-vue'

const props = defineProps({
  // 地图配置
  mapKey: {
    type: String,
    default: import.meta.env.VITE_AMAP_KEY || ''
  },
  
  // 初始位置
  center: {
    type: Array,
    default: () => [116.397428, 39.90923] // 北京
  },
  
  // 初始缩放级别
  zoom: {
    type: Number,
    default: 12
  },
  
  // 控件显示
  showControls: {
    type: Boolean,
    default: true
  },
  showCoordinate: {
    type: Boolean,
    default: true
  },
  showSearch: {
    type: Boolean,
    default: true
  },
  showMeasure: {
    type: Boolean,
    default: true
  },
  
  // 初始状态
  initialTraffic: {
    type: Boolean,
    default: false
  },
  initialHeatmap: {
    type: Boolean,
    default: false
  },
  initialBuildings: {
    type: Boolean,
    default: false
  },
  
  // 地图样式
  mapStyle: {
    type: String,
    default: 'normal' // normal, dark, light, fresh, grey, ...
  },
  
  // 标记点
  markers: {
    type: Array,
    default: () => []
  },
  
  // 折线
  polylines: {
    type: Array,
    default: () => []
  },
  
  // 多边形
  polygons: {
    type: Array,
    default: () => []
  }
})

const emit = defineEmits([
  'map-loaded',
  'map-click',
  'map-moveend',
  'map-zoomchange',
  'marker-click',
  'search-result'
])

// 地图实例
let map = null
let AMap = null

// 响应式数据
const mapContainer = ref(null)
const mapType = ref(props.mapStyle)
const showTraffic = ref(props.initialTraffic)
const showHeatmap = ref(props.initialHeatmap)
const showBuildings = ref(props.initialBuildings)

const currentPosition = ref(null)
const currentZoom = ref(props.zoom)
const currentAddress = ref('')
const cursorLng = ref(0)
const cursorLat = ref(0)

const searchKeyword = ref('')
const searchResults = ref([])

const measureMode = ref(null)
const measureResult = ref(null)
const isFullscreen = ref(false)

// 地图覆盖物
const mapOverlays = reactive({
  markers: [],
  polylines: [],
  polygons: [],
  trafficLayer: null,
  heatmapLayer: null,
  buildingsLayer: null,
  measureOverlay: null
})

// 初始化地图
const initMap = async () => {
  try {
    if (!props.mapKey) {
      if (import.meta.env.MODE === 'development') {
        console.warn('[高德地图] 请在 .env.development 中配置 VITE_AMAP_KEY 以显示地图')
      }
      return
    }
    
    AMap = await AMapLoader.load({
      key: props.mapKey,
      version: import.meta.env.VITE_AMAP_VERSION || '2.0',
      plugins: [
        'AMap.ToolBar',
        'AMap.Scale',
        'AMap.OverView',
        'AMap.MapType',
        'AMap.Geolocation',
        'AMap.Geocoder',
        'AMap.PlaceSearch',
        'AMap.Traffic',
        'AMap.HeatMap',
        'AMap.Buildings',
        'AMap.Marker',
        'AMap.Polyline',
        'AMap.Polygon',
        'AMap.RangingTool',
        'AMap.RectangleEditor'
      ]
    })
    
    // 创建地图实例
    map = new AMap.Map(mapContainer.value, {
      zoom: props.zoom,
      center: props.center,
      viewMode: '3D',
      mapStyle: getMapStyle(mapType.value),
      showIndoorMap: true,
      resizeEnable: true,
      rotateEnable: true,
      pitchEnable: true,
      pitch: 0,
      rotation: 0
    })
    
    // 初始化基础控件
    initBasicControls()
    
    // 绑定事件
    bindMapEvents()
    
    // 加载覆盖物
    loadOverlays()
    
    // 获取当前位置信息
    getCurrentAddress()
    
    emit('map-loaded', map)
    
  } catch (error) {
    console.error('地图加载失败:', error)
  }
}

// 获取地图样式
const getMapStyle = (type) => {
  const styleMap = {
    normal: 'amap://styles/normal',
    dark: 'amap://styles/dark',
    light: 'amap://styles/light',
    fresh: 'amap://styles/fresh',
    grey: 'amap://styles/grey',
    satellite: 'amap://styles/satellite'
  }
  return styleMap[type] || styleMap.normal
}

// 初始化基础控件
const initBasicControls = () => {
  if (!map || !AMap) return
  
  // 工具条控件
  map.addControl(new AMap.ToolBar({
    position: 'RB',
    liteStyle: true
  }))
  
  // 比例尺控件
  map.addControl(new AMap.Scale({
    position: 'LB'
  }))
  
  // 鹰眼控件
  map.addControl(new AMap.OverView({
    isOpen: false
  }))
  
  // 地图类型控件
  map.addControl(new AMap.MapType({
    defaultType: 0,
    showTraffic: false,
    showRoad: true
  }))
}

// 绑定地图事件
const bindMapEvents = () => {
  if (!map) return
  
  // 地图点击事件
  map.on('click', (e) => {
    cursorLng.value = e.lnglat.getLng()
    cursorLat.value = e.lnglat.getLat()
    emit('map-click', {
      lng: e.lnglat.getLng(),
      lat: e.lnglat.getLat(),
      pixel: e.pixel
    })
  })
  
  // 地图移动结束
  map.on('moveend', () => {
    const center = map.getCenter()
    currentPosition.value = {
      lng: center.getLng(),
      lat: center.getLat()
    }
    getCurrentAddress()
    emit('map-moveend', currentPosition.value)
  })
  
  // 地图缩放变化
  map.on('zoomchange', () => {
    currentZoom.value = map.getZoom()
    emit('map-zoomchange', currentZoom.value)
  })
  
  // 鼠标移动显示坐标
  map.on('mousemove', (e) => {
    cursorLng.value = e.lnglat.getLng()
    cursorLat.value = e.lnglat.getLat()
  })
}

// 加载覆盖物
const loadOverlays = () => {
  if (!map || !AMap) return
  
  // 清理之前的覆盖物
  clearOverlays()
  
  // 添加标记点
  if (props.markers && props.markers.length > 0) {
    addMarkers(props.markers)
  }
  
  // 添加折线
  if (props.polylines && props.polylines.length > 0) {
    addPolylines(props.polylines)
  }
  
  // 添加多边形
  if (props.polygons && props.polygons.length > 0) {
    addPolygons(props.polygons)
  }
}

// 添加标记点
const addMarkers = (markers) => {
  markers.forEach(markerConfig => {
    const marker = new AMap.Marker({
      position: markerConfig.position,
      title: markerConfig.title,
      content: markerConfig.content,
      offset: new AMap.Pixel(-13, -30),
      ...markerConfig.options
    })
    
    marker.on('click', () => {
      emit('marker-click', {
        marker: marker,
        data: markerConfig.data
      })
    })
    
    marker.setMap(map)
    mapOverlays.markers.push(marker)
  })
}

// 添加折线
const addPolylines = (polylines) => {
  polylines.forEach(polylineConfig => {
    const polyline = new AMap.Polyline({
      path: polylineConfig.path,
      strokeColor: polylineConfig.strokeColor || '#1890ff',
      strokeWeight: polylineConfig.strokeWeight || 4,
      strokeOpacity: polylineConfig.strokeOpacity || 0.8,
      strokeStyle: polylineConfig.strokeStyle || 'solid',
      lineJoin: 'round',
      lineCap: 'round',
      ...polylineConfig.options
    })
    
    polyline.setMap(map)
    mapOverlays.polylines.push(polyline)
  })
}

// 添加多边形
const addPolygons = (polygons) => {
  polygons.forEach(polygonConfig => {
    const polygon = new AMap.Polygon({
      path: polygonConfig.path,
      strokeColor: polygonConfig.strokeColor || '#1890ff',
      strokeWeight: polygonConfig.strokeWeight || 2,
      strokeOpacity: polygonConfig.strokeOpacity || 0.8,
      fillColor: polygonConfig.fillColor || '#1890ff',
      fillOpacity: polygonConfig.fillOpacity || 0.3,
      ...polygonConfig.options
    })
    
    polygon.setMap(map)
    mapOverlays.polygons.push(polygon)
  })
}

// 清理覆盖物
const clearOverlays = () => {
  // 清理标记点
  mapOverlays.markers.forEach(marker => {
    map.remove(marker)
  })
  mapOverlays.markers = []
  
  // 清理折线
  mapOverlays.polylines.forEach(polyline => {
    map.remove(polyline)
  })
  mapOverlays.polylines = []
  
  // 清理多边形
  mapOverlays.polygons.forEach(polygon => {
    map.remove(polygon)
  })
  mapOverlays.polygons = []
  
  // 清理测量覆盖物
  if (mapOverlays.measureOverlay) {
    map.remove(mapOverlays.measureOverlay)
    mapOverlays.measureOverlay = null
  }
}

// 获取当前位置地址
const getCurrentAddress = () => {
  if (!map || !AMap || !currentPosition.value) return
  
  const geocoder = new AMap.Geocoder()
  geocoder.getAddress(currentPosition.value, (status, result) => {
    if (status === 'complete' && result.regeocode) {
      currentAddress.value = result.regeocode.formattedAddress
    }
  })
}

// 地图控制方法
const zoomIn = () => {
  if (map) {
    map.zoomIn()
  }
}

const zoomOut = () => {
  if (map) {
    map.zoomOut()
  }
}

const locateCenter = () => {
  if (map) {
    map.setCenter(props.center)
    map.setZoom(props.zoom)
  }
}

const refreshMap = () => {
  if (map) {
    map.setFitView()
  }
}

const toggleTraffic = (show) => {
  if (!map || !AMap) return
  
  if (show) {
    if (!mapOverlays.trafficLayer) {
      mapOverlays.trafficLayer = new AMap.Traffic({
        autoRefresh: true
      })
    }
    mapOverlays.trafficLayer.setMap(map)
  } else {
    if (mapOverlays.trafficLayer) {
      mapOverlays.trafficLayer.setMap(null)
    }
  }
}

const toggleHeatmap = (show) => {
  if (!map || !AMap) return
  
  if (show) {
    if (!mapOverlays.heatmapLayer) {
      const HeatMapClass = AMap.HeatMap || AMap.Heatmap
      mapOverlays.heatmapLayer = new HeatMapClass(map, {
        radius: 25,
        opacity: [0, 0.8]
      })
      // 可以设置热力图数据
      // mapOverlays.heatmapLayer.setDataSet({...})
    }
    mapOverlays.heatmapLayer.setMap(map)
  } else {
    if (mapOverlays.heatmapLayer) {
      mapOverlays.heatmapLayer.setMap(null)
    }
  }
}

const toggleBuildings = (show) => {
  if (!map || !AMap) return
  
  if (show) {
    if (!mapOverlays.buildingsLayer) {
      mapOverlays.buildingsLayer = new AMap.Buildings({
        zooms: [16, 20],
        opacity: 0.9,
        heightFactor: 1
      })
    }
    mapOverlays.buildingsLayer.setMap(map)
  } else {
    if (mapOverlays.buildingsLayer) {
      mapOverlays.buildingsLayer.setMap(null)
    }
  }
}

const changeMapType = (type) => {
  if (map) {
    map.setMapStyle(getMapStyle(type))
  }
}

// 搜索相关方法
const querySearch = (queryString, cb) => {
  if (!AMap) {
    cb([])
    return
  }
  
  if (!queryString.trim()) {
    cb([])
    return
  }
  
  // 这里可以调用高德搜索API
  // 为了示例，返回模拟数据
  const results = [
    {
      name: '天安门广场',
      address: '北京市东城区东长安街',
      location: [116.397428, 39.90923]
    },
    {
      name: '王府井',
      address: '北京市东城区王府井大街',
      location: [116.417428, 39.91923]
    }
  ]
  
  cb(results.filter(item => 
    item.name.includes(queryString) || 
    item.address.includes(queryString)
  ))
}

const handleSearchSelect = (item) => {
  if (item && item.location) {
    map.setCenter(item.location)
    map.setZoom(16)
    searchResults.value = [item]
    emit('search-result', item)
  }
}

const handleSearch = () => {
  if (!searchKeyword.value.trim()) return
  
  // 模拟搜索
  const results = [
    {
      name: `搜索结果: ${searchKeyword.value}`,
      address: '北京市某地',
      location: [116.407428, 39.90923]
    }
  ]
  
  searchResults.value = results
  
  if (results.length > 0) {
    handleSearchSelect(results[0])
  }
}

const selectSearchResult = (result) => {
  handleSearchSelect(result)
}

// 测量工具方法
const startDistanceMeasure = () => {
  if (!AMap || !map) return
  
  measureMode.value = 'distance'
  clearMeasure()
  
  const rangingTool = new AMap.RangingTool(map)
  rangingTool.turnOn()
  
  rangingTool.on('end', (e) => {
    measureResult.value = {
      distance: e.rulerDistance,
      points: e.points
    }
    mapOverlays.measureOverlay = e.measure
    emit('measure-end', measureResult.value)
  })
}

const startAreaMeasure = () => {
  if (!AMap || !map) return
  
  measureMode.value = 'area'
  clearMeasure()
  
  // 创建测量多边形
  const polygon = new AMap.Polygon({
    strokeColor: '#1890ff',
    strokeWeight: 2,
    strokeOpacity: 0.8,
    fillColor: '#1890ff',
    fillOpacity: 0.3
  })
  
  polygon.setMap(map)
  mapOverlays.measureOverlay = polygon
  
  // 可以添加多边形编辑工具
  // const editor = new AMap.RectangleEditor(map, polygon)
  // editor.open()
}

const clearMeasure = () => {
  measureMode.value = null
  measureResult.value = null
  
  if (mapOverlays.measureOverlay) {
    map.remove(mapOverlays.measureOverlay)
    mapOverlays.measureOverlay = null
  }
}

const closeMeasure = () => {
  measureMode.value = null
  measureResult.value = null
  clearMeasure()
}

// 全屏控制
const toggleFullscreen = () => {
  const container = mapContainer.value.parentElement
  
  if (!document.fullscreenElement) {
    container.requestFullscreen?.().then(() => {
      isFullscreen.value = true
      if (map) {
        map.resize()
      }
    })
  } else {
    document.exitFullscreen?.().then(() => {
      isFullscreen.value = false
      if (map) {
        map.resize()
      }
    })
  }
}

// 监听全屏变化
const handleFullscreenChange = () => {
  isFullscreen.value = !!document.fullscreenElement
  if (map) {
    map.resize()
  }
}

// 暴露方法给父组件
const getMapInstance = () => map
const addMarker = (markerConfig) => {
  addMarkers([markerConfig])
}
const addPolyline = (polylineConfig) => {
  addPolylines([polylineConfig])
}
const addPolygon = (polygonConfig) => {
  addPolygons([polygonConfig])
}
const clearAllOverlays = () => {
  clearOverlays()
}
const setCenter = (lnglat) => {
  if (map) {
    map.setCenter(lnglat)
  }
}
const setZoom = (zoom) => {
  if (map) {
    map.setZoom(zoom)
  }
}
const fitBounds = (bounds) => {
  if (map) {
    map.setBounds(bounds)
  }
}

defineExpose({
  getMapInstance,
  addMarker,
  addPolyline,
  addPolygon,
  clearAllOverlays,
  setCenter,
  setZoom,
  fitBounds
})

// 生命周期
onMounted(() => {
  initMap()
  document.addEventListener('fullscreenchange', handleFullscreenChange)
})

onUnmounted(() => {
  if (map) {
    map.destroy()
  }
  document.removeEventListener('fullscreenchange', handleFullscreenChange)
})

// 监听props变化
watch(() => props.markers, (newMarkers) => {
  loadOverlays()
}, { deep: true })

watch(() => props.center, (newCenter) => {
  if (map && newCenter) {
    map.setCenter(newCenter)
  }
})

watch(() => props.zoom, (newZoom) => {
  if (map && newZoom) {
    map.setZoom(newZoom)
  }
})
</script>

<style lang="scss" scoped>
.amap-container {
  position: relative;
  width: 100%;
  height: 100%;
  
  .map-wrapper {
    width: 100%;
    height: 100%;
    border-radius: 8px;
    overflow: hidden;
  }
  
  .map-controls {
    position: absolute;
    top: 20px;
    right: 20px;
    z-index: 1000;
    
    .control-card {
      width: 280px;
      max-height: 80vh;
      overflow-y: auto;
      
      .control-group {
        margin-bottom: 20px;
        
        &:last-child {
          margin-bottom: 0;
        }
        
        .control-title {
          font-size: 14px;
          font-weight: bold;
          color: #303133;
          margin-bottom: 10px;
          padding-bottom: 5px;
          border-bottom: 1px solid #ebeef5;
        }
        
        .control-buttons {
          display: flex;
          justify-content: center;
        }
        
        .layer-controls {
          .el-switch {
            display: block;
            margin-bottom: 8px;
            
            &:last-child {
              margin-bottom: 0;
            }
          }
        }
        
        .map-type-controls {
          .el-radio-group {
            width: 100%;
            
            .el-radio-button {
              flex: 1;
              
              :deep(.el-radio-button__inner) {
                width: 100%;
              }
            }
          }
        }
        
        .position-info {
          .info-item {
            display: flex;
            justify-content: space-between;
            margin-bottom: 6px;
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
              max-width: 60%;
              word-break: break-all;
              
              &.address {
                text-align: right;
              }
            }
          }
        }
      }
    }
  }
  
  .coordinate-display {
    position: absolute;
    bottom: 20px;
    left: 20px;
    background: rgba(0, 0, 0, 0.7);
    color: white;
    padding: 8px 12px;
    border-radius: 4px;
    font-size: 12px;
    z-index: 1000;
    
    .coordinate-info {
      display: flex;
      gap: 8px;
      align-items: center;
      
      .label {
        color: #ccc;
      }
      
      .value {
        font-family: monospace;
      }
    }
  }
  
  .measure-tools {
    position: absolute;
    top: 20px;
    left: 20px;
    z-index: 1000;
    
    .measure-card {
      width: 220px;
      
      .measure-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        font-size: 14px;
        font-weight: bold;
        color: #303133;
      }
      
      .measure-content {
        .measure-result {
          margin-top: 15px;
          padding-top: 15px;
          border-top: 1px solid #ebeef5;
          
          .result-item {
            display: flex;
            justify-content: space-between;
            font-size: 12px;
            
            .label {
              color: #666;
            }
            
            .value {
              color: #303133;
              font-weight: bold;
            }
          }
        }
      }
    }
  }
  
  .search-box {
    position: absolute;
    top: 20px;
    left: 50%;
    transform: translateX(-50%);
    z-index: 1000;
    width: 400px;
    
    @media (max-width: 768px) {
      width: 300px;
    }
    
    .search-card {
      .search-content {
        display: flex;
        gap: 10px;
        
        .search-input {
          flex: 1;
        }
      }
      
      .search-results {
        max-height: 300px;
        overflow-y: auto;
        margin-top: 10px;
        
        .search-result-item {
          padding: 10px;
          border-bottom: 1px solid #ebeef5;
          cursor: pointer;
          transition: background-color 0.2s;
          
          &:hover {
            background: #f5f7fa;
          }
          
          &:last-child {
            border-bottom: none;
          }
          
          .result-title {
            font-weight: bold;
            color: #303133;
            margin-bottom: 4px;
          }
          
          .result-address {
            font-size: 12px;
            color: #909399;
          }
        }
      }
    }
  }
  
  .fullscreen-toggle {
    position: absolute;
    bottom: 20px;
    right: 20px;
    z-index: 1000;
  }
}

// 地图全屏样式
:fullscreen .amap-container {
  width: 100vw;
  height: 100vh;
  
  .map-wrapper {
    border-radius: 0;
  }
}
</style>