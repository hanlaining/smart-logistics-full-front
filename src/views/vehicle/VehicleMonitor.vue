<template>
  <div class="vehicle-monitor-container">
    <el-row :gutter="20">
      <el-col :xs="24" :sm="24" :md="16" :lg="16" :xl="16">
        <el-card>
          <template #header>
            <div class="card-header">
              <span>车辆实时监控</span>
              <el-button :icon="Refresh" @click="refreshData">刷新</el-button>
            </div>
          </template>
          <div ref="mapContainer" class="map-container"></div>
        </el-card>
      </el-col>
      <el-col :xs="24" :sm="24" :md="8" :lg="8" :xl="8">
        <el-card class="status-panel">
          <template #header>
            <div class="status-header">
              <span>车辆状态</span>
              <el-select
                v-model="statusFilter"
                placeholder="状态筛选"
                clearable
                size="small"
                style="width: 110px"
              >
                <el-option label="全部" value="" />
                <el-option label="运行中" value="online" />
                <el-option label="维修中" value="maintenance" />
                <el-option label="离线" value="offline" />
                <el-option label="忙碌" value="busy" />
              </el-select>
            </div>
          </template>
          <div class="status-list">
            <div
              v-for="vehicle in filteredVehicleList"
              :key="vehicle.id"
              class="status-item"
              @click="locateVehicle(vehicle)"
            >
              <div class="status-dot" :class="vehicle.status"></div>
              <div class="status-info">
                <div class="status-plate">车牌 {{ vehicle.licensePlate }}</div>
                <div class="status-detail">
                  <span>速度: {{ vehicle.speed ?? 0 }}km/h</span>
                  <span v-if="vehicle.temperature != null">温度: {{ vehicle.temperature }}°C</span>
                </div>
              </div>
            </div>
            <el-empty v-if="filteredVehicleList.length === 0" description="暂无车辆" :image-size="60" />
          </div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import { ElMessage } from 'element-plus'
import { Refresh } from '@element-plus/icons-vue'
import AMapLoader from '@amap/amap-jsapi-loader'
import { getVehicleMonitor } from '@/api/modules/vehicle'

const mapContainer = ref(null)
const vehicleList = ref([])
const statusFilter = ref('')
const filteredVehicleList = computed(() => {
  if (!statusFilter.value) return vehicleList.value
  return vehicleList.value.filter(v => (v.status || '') === statusFilter.value)
})
let map = null
let AMap = null
const markers = []
let refreshTimer = null

const initMap = async () => {
  if (!mapContainer.value) return

  try {
    AMap = await AMapLoader.load({
      key: import.meta.env.VITE_AMAP_KEY,
      version: import.meta.env.VITE_AMAP_VERSION || '2.0',
      plugins: ['AMap.ToolBar', 'AMap.Scale', 'AMap.Marker'],
    })

    map = new AMap.Map(mapContainer.value, {
      zoom: 11,
      center: [116.397428, 39.90923],
    })

    map.addControl(new AMap.ToolBar())
    map.addControl(new AMap.Scale())

    await loadVehicleData()
    
    // 定时刷新
    refreshTimer = setInterval(() => {
      loadVehicleData()
    }, 5000)
  } catch (error) {
    console.error('地图初始化失败:', error)
    ElMessage.error('地图加载失败')
  }
}

const loadVehicleData = async () => {
  if (!map) return
  try {
    const res = await getVehicleMonitor()
    const data = res.data || res
    const list = Array.isArray(data) ? data : (data?.list ?? [])
    vehicleList.value = list
    updateMarkersByFilter()
  } catch (error) {
    ElMessage.error('获取车辆数据失败')
  }
}

const refreshData = () => {
  loadVehicleData()
}

const locateVehicle = (vehicle) => {
  if (vehicle.currentLocation && map) {
    map.setCenter(vehicle.currentLocation)
    map.setZoom(15)
  }
}

const updateMarkersByFilter = () => {
  if (!map || !AMap) return
  const list = statusFilter.value
    ? vehicleList.value.filter(v => (v.status || '') === statusFilter.value)
    : vehicleList.value
  markers.forEach(marker => map.remove(marker))
  markers.length = 0
  list.forEach(vehicle => {
    if (vehicle.currentLocation && vehicle.currentLocation.length === 2) {
      const marker = new AMap.Marker({
        position: vehicle.currentLocation,
        title: vehicle.licensePlate,
      })
      marker.setMap(map)
      markers.push(marker)
    }
  })
  if (markers.length > 0) map.setFitView(markers)
}

watch(statusFilter, () => {
  updateMarkersByFilter()
})

onMounted(() => {
  initMap()
})

onUnmounted(() => {
  if (refreshTimer) {
    clearInterval(refreshTimer)
  }
  if (map) {
    map.destroy()
  }
})
</script>

<style lang="scss" scoped>
.vehicle-monitor-container {
  padding: 20px;
  background: white;
  border-radius: 6px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  min-height: calc(100vh - 200px);

  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }

  .map-container {
    width: 100%;
    height: 600px;
  }

  .status-panel {
    height: 100%;
    :deep(.el-card__body) {
      padding: 0;
    }
  }

  .status-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    width: 100%;
  }

  .status-list {
    max-height: 580px;
    overflow-y: auto;
    padding: 12px;

    .status-item {
      display: flex;
      align-items: center;
      padding: 10px;
      margin-bottom: 10px;
      border: 1px solid #ebeef5;
      border-radius: 4px;
      cursor: pointer;
      transition: all 0.3s;

      &:hover {
        background: #f5f7fa;
      }

      .status-dot {
        width: 12px;
        height: 12px;
        border-radius: 50%;
        margin-right: 10px;

        &.online {
          background: #67c23a;
        }

        &.offline {
          background: #909399;
        }

        &.busy {
          background: #e6a23c;
        }
      }

      .status-info {
        flex: 1;

        .status-plate {
          font-weight: bold;
          margin-bottom: 5px;
        }

        .status-detail {
          font-size: 12px;
          color: #909399;
          display: flex;
          flex-direction: column;
          gap: 2px;
        }
      }
    }
  }
}
</style>
