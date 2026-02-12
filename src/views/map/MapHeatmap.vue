<template>
  <div class="map-heatmap-container">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>物流热力图</span>
          <div class="header-actions">
            <el-button :icon="Refresh" @click="refreshData">刷新</el-button>
            <el-select v-model="heatmapType" placeholder="热力图类型" style="width: 150px" @change="updateHeatmap">
              <el-option label="订单密度" value="order" />
              <el-option label="车辆密度" value="vehicle" />
              <el-option label="配送密度" value="delivery" />
            </el-select>
          </div>
        </div>
      </template>

      <div ref="mapContainer" class="map-container"></div>

      <!-- 图例 -->
      <el-card class="legend-card" style="margin-top: 20px">
        <div class="legend-content">
          <div class="legend-item">
            <span class="legend-color" style="background: #00ff00;"></span>
            <span>低密度</span>
          </div>
          <div class="legend-item">
            <span class="legend-color" style="background: #ffff00;"></span>
            <span>中密度</span>
          </div>
          <div class="legend-item">
            <span class="legend-color" style="background: #ff0000;"></span>
            <span>高密度</span>
          </div>
        </div>
      </el-card>
    </el-card>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { ElMessage } from 'element-plus'
import { Refresh } from '@element-plus/icons-vue'
import AMapLoader from '@amap/amap-jsapi-loader'
import { getHeatmapData } from '@/api/modules/map'

const mapContainer = ref(null)
const heatmapType = ref('order')
let map = null
let AMap = null
let heatmapLayer = null

const initMap = async () => {
  if (!mapContainer.value) return

  try {
    AMap = await AMapLoader.load({
      key: import.meta.env.VITE_AMAP_KEY,
      version: import.meta.env.VITE_AMAP_VERSION || '2.0',
      plugins: ['AMap.ToolBar', 'AMap.Scale', 'AMap.HeatMap'],
    })

    map = new AMap.Map(mapContainer.value, {
      zoom: 11,
      center: [116.397428, 39.90923],
    })

    map.addControl(new AMap.ToolBar())
    map.addControl(new AMap.Scale())

    await loadHeatmapData()
  } catch (error) {
    console.error('地图初始化失败:', error)
    ElMessage.error('地图加载失败，请检查高德地图配置')
  }
}

const loadHeatmapData = async () => {
  if (!map || !AMap) return
  try {
    const res = await getHeatmapData()
    const raw = res?.data ?? res
    const data = Array.isArray(raw) ? raw : (raw?.points ? raw.points : [])

    // 移除旧的热力图层
    if (heatmapLayer && map) {
      try { map.remove(heatmapLayer) } catch (_) {}
      heatmapLayer = null
    }

    // 创建热力图层（2.0 已重命名为 AMap.HeatMap，注意大写 M）
    const HeatMapClass = AMap.HeatMap || AMap.Heatmap
    if (data.length > 0 && typeof HeatMapClass === 'function') {
      heatmapLayer = new HeatMapClass(map, {
        radius: 25,
        opacity: [0, 0.8],
      })

      // 转换数据格式
      const heatmapData = data.map(item => ({
        lng: item.lng,
        lat: item.lat,
        count: item.count || 1,
      }))

      heatmapLayer.setDataSet({
        data: heatmapData,
        max: Math.max(...heatmapData.map(d => d.count)),
      })

      heatmapLayer.setMap(map)
    }
  } catch (error) {
    ElMessage.error('获取热力图数据失败')
  }
}

const updateHeatmap = () => {
  loadHeatmapData()
}

const refreshData = () => {
  loadHeatmapData()
}

onMounted(() => {
  initMap()
})

onUnmounted(() => {
  if (heatmapLayer) {
    map.remove(heatmapLayer)
  }
  if (map) {
    map.destroy()
  }
})
</script>

<style lang="scss" scoped>
.map-heatmap-container {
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

  .legend-card {
    .legend-content {
      display: flex;
      gap: 30px;

      .legend-item {
        display: flex;
        align-items: center;
        gap: 8px;

        .legend-color {
          width: 20px;
          height: 20px;
          border-radius: 4px;
        }
      }
    }
  }
}
</style>
