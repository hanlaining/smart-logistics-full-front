<template>
  <div class="map-distribution-container">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>车辆分布</span>
          <div class="header-actions">
            <el-button :icon="Refresh" @click="refreshMap">刷新</el-button>
            <el-select v-model="filterStatus" placeholder="筛选状态" style="width: 150px" @change="handleFilterChange">
              <el-option label="全部" value="" />
              <el-option label="在线" value="online" />
              <el-option label="离线" value="offline" />
              <el-option label="忙碌" value="busy" />
            </el-select>
          </div>
        </div>
      </template>

      <div ref="mapContainer" class="map-container"></div>

      <!-- 车辆列表 -->
      <el-card class="vehicle-list-card" style="margin-top: 20px">
        <template #header>
          <span>车辆列表</span>
        </template>
        <el-table :data="vehicleList" v-loading="loading">
          <el-table-column prop="plate" label="车牌号" width="120" />
          <el-table-column prop="driver" label="司机" width="100" />
          <el-table-column prop="status" label="状态" width="100">
            <template #default="{ row }">
              <el-tag :type="getStatusType(row.status)">{{ getStatusText(row.status) }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="location" label="位置">
            <template #default="{ row }">
              {{ row.location ? `${row.location[0].toFixed(4)}, ${row.location[1].toFixed(4)}` : '-' }}
            </template>
          </el-table-column>
          <el-table-column label="操作" width="120">
            <template #default="{ row }">
              <el-button type="primary" link @click="locateVehicle(row)">定位</el-button>
            </template>
          </el-table-column>
        </el-table>
      </el-card>
    </el-card>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { ElMessage } from 'element-plus'
import { Refresh } from '@element-plus/icons-vue'
import AMapLoader from '@amap/amap-jsapi-loader'
import { getVehicleDistribution } from '@/api/modules/vehicle'

const mapContainer = ref(null)
const loading = ref(false)
const filterStatus = ref('')
const vehicleList = ref([])
let map = null
let AMap = null
const markers = []

const getStatusType = (status) => {
  const typeMap = {
    online: 'success',
    offline: 'info',
    busy: 'warning',
    maintenance: 'danger',
  }
  return typeMap[status] || 'info'
}

const getStatusText = (status) => {
  const textMap = {
    online: '在线',
    offline: '离线',
    busy: '忙碌',
    maintenance: '维修中',
  }
  return textMap[status] || '未知'
}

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
  } catch (error) {
    console.error('地图初始化失败:', error)
    ElMessage.error('地图加载失败，请检查高德地图配置')
  }
}

const loadVehicleData = async () => {
  loading.value = true
  try {
    const res = await getVehicleDistribution()
    const data = res.data || res
    vehicleList.value = data

    // 清除旧标记
    markers.forEach(marker => map.remove(marker))
    markers.length = 0

    // 添加车辆标记
    data.forEach(vehicle => {
      if (!filterStatus.value || vehicle.status === filterStatus.value) {
        if (vehicle.location && vehicle.location.length === 2) {
          const marker = new AMap.Marker({
            position: vehicle.location,
            title: `${vehicle.plate} - ${getStatusText(vehicle.status)}`,
            icon: new AMap.Icon({
              size: new AMap.Size(32, 32),
              image: getMarkerIcon(vehicle.status),
            }),
          })

          marker.setMap(map)
          markers.push(marker)

          // 点击标记显示信息
          marker.on('click', () => {
            const infoWindow = new AMap.InfoWindow({
              content: `
                <div style="padding: 10px;">
                  <h4>${vehicle.plate}</h4>
                  <p>司机：${vehicle.driver || '-'}</p>
                  <p>状态：${getStatusText(vehicle.status)}</p>
                  <p>位置：${vehicle.location[0].toFixed(4)}, ${vehicle.location[1].toFixed(4)}</p>
                </div>
              `,
            })
            infoWindow.open(map, vehicle.location)
          })
        }
      }
    })

    // 调整地图视野
    if (markers.length > 0) {
      map.setFitView(markers)
    }
  } catch (error) {
    ElMessage.error('获取车辆数据失败')
  } finally {
    loading.value = false
  }
}

const getMarkerIcon = (status) => {
  // 这里可以使用不同颜色的图标，暂时使用默认图标
  return 'https://webapi.amap.com/theme/v1.3/markers/n/mark_r.png'
}

const refreshMap = () => {
  loadVehicleData()
}

const handleFilterChange = () => {
  loadVehicleData()
}

const locateVehicle = (vehicle) => {
  if (vehicle.location && map) {
    map.setCenter(vehicle.location)
    map.setZoom(15)
  }
}

onMounted(() => {
  initMap()
})

onUnmounted(() => {
  if (map) {
    map.destroy()
  }
})
</script>

<style lang="scss" scoped>
.map-distribution-container {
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
    border: 1px solid #ebeef5;
    border-radius: 4px;
  }

  .vehicle-list-card {
    margin-top: 20px;
  }
}
</style>
