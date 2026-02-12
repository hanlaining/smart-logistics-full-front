<template>
  <div class="map-track-container">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>轨迹追踪</span>
          <el-button type="primary" :icon="Refresh" @click="loadTracks" :loading="loading">刷新 / 加载轨迹</el-button>
        </div>
      </template>
      <div ref="mapContainer" class="map-container"></div>
      <el-alert
        v-if="!mapInited && !loading"
        title="提示"
        type="info"
        :closable="false"
        show-icon
        style="margin-top: 16px"
      >
        点击「刷新 / 加载轨迹」加载地图并拉取示例轨迹，选择订单或车辆后可在此查看实时与历史轨迹。
      </el-alert>
      <el-alert
        v-else-if="trackLoaded"
        title="轨迹已加载"
        type="success"
        :closable="false"
        show-icon
        style="margin-top: 16px"
      >
        当前为示例轨迹，可选择具体车辆或订单后重新加载。
      </el-alert>
    </el-card>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { Refresh } from '@element-plus/icons-vue'
import AMapLoader from '@amap/amap-jsapi-loader'
import { getTrackData } from '@/api/modules/map'

const mapContainer = ref(null)
const loading = ref(false)
const mapInited = ref(false)
const trackLoaded = ref(false)
let map = null
let AMap = null
let polyline = null

const initMap = async () => {
  if (!mapContainer.value) return
  try {
    AMap = await AMapLoader.load({
      key: import.meta.env.VITE_AMAP_KEY,
      version: import.meta.env.VITE_AMAP_VERSION || '2.0',
      plugins: ['AMap.ToolBar', 'AMap.Scale'],
    })
    map = new AMap.Map(mapContainer.value, {
      zoom: 12,
      center: [116.397428, 39.90923],
    })
    map.addControl(new AMap.ToolBar())
    map.addControl(new AMap.Scale())
    mapInited.value = true
  } catch (e) {
    console.error('地图初始化失败:', e)
  }
}

const loadTracks = async () => {
  loading.value = true
  trackLoaded.value = false
  try {
    if (!mapInited.value) await initMap()
    if (!map || !AMap) {
      loading.value = false
      return
    }
    const res = await getTrackData(1, null, null)
    const data = res?.data ?? res
    const points = data?.trackPoints ?? []
    if (points.length > 0) {
      const path = points.map(p => [p.lng, p.lat])
      if (polyline) map.remove(polyline)
      polyline = new AMap.Polyline({
        path,
        strokeColor: '#3388ff',
        strokeWeight: 6,
        strokeOpacity: 0.8,
      })
      map.add(polyline)
      map.setFitView([polyline])
      trackLoaded.value = true
    }
  } catch (e) {
    console.error('加载轨迹失败:', e)
  } finally {
    loading.value = false
  }
}

// 进入页面即加载地图与示例轨迹，无需手动刷新
onMounted(() => {
  loadTracks()
})

onUnmounted(() => {
  if (polyline && map) map.remove(polyline)
  if (map) map.destroy()
})
</script>

<style lang="scss" scoped>
.map-track-container {
  padding: 0;
}
.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.map-container {
  width: 100%;
  min-height: 450px;
  height: 500px;
  background: #f5f7fa;
  border-radius: 8px;
}
</style>
