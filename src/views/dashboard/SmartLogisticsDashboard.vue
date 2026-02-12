<template>
  <div class="data-screen">
    <!-- 顶部栏：日期时间 | 标题 | 天气/返回 -->
    <header class="screen-header">
      <div class="header-left">
        <span class="digital-date">{{ nowDate }}</span>
        <span class="digital-week">{{ nowWeek }}</span>
        <span class="digital-time">{{ nowTime }}</span>
      </div>
      <div class="header-center">
        <h1 class="screen-title">智能物流配送系统</h1>
        <p class="screen-subtitle">大数据可视化中心</p>
      </div>
      <div class="header-right">
        <span class="weather-tag">实时监控</span>
        <router-link to="/dashboard" class="back-link">返回操作台</router-link>
      </div>
    </header>

    <div class="screen-body">
      <!-- 左列 -->
      <aside class="panel panel-left">
        <section class="block overview-block">
          <div class="block-title">
            <span class="title-icon"></span>
            运营概况
          </div>
          <div class="overview-grid">
            <div class="overview-item">
              <div class="overview-value">{{ stats.todayOrders || '1,245' }}</div>
              <div class="overview-label">今日订单</div>
            </div>
            <div class="overview-item">
              <div class="overview-value">{{ stats.vehiclesOnRoad || '356' }}</div>
              <div class="overview-label">在途车辆</div>
            </div>
            <div class="overview-item">
              <div class="overview-value">{{ stats.ontimeRate || '98.7%' }}</div>
              <div class="overview-label">准时率</div>
            </div>
            <div class="overview-item">
              <div class="overview-value">{{ stats.abnormalWarnings || '23' }}</div>
              <div class="overview-label">异常预警</div>
            </div>
          </div>
        </section>

        <section class="block gauge-block">
          <div class="block-title">物流畅达</div>
          <div class="gauge-row">
            <div class="gauge-wrap">
              <div ref="orderGaugeRef" class="gauge-chart"></div>
              <div class="gauge-label">订单完成率</div>
            </div>
            <div class="gauge-wrap">
              <div ref="vehicleGaugeRef" class="gauge-chart"></div>
              <div class="gauge-label">运力使用率</div>
            </div>
          </div>
        </section>

        <section class="block trend-block">
          <div class="block-title">订单趋势</div>
          <div ref="leftTrendRef" class="mini-chart"></div>
        </section>
      </aside>

      <!-- 中列：地图 + 核心指标 -->
      <main class="panel panel-center">
        <div class="center-cards">
          <div class="agg-card">
            <span class="agg-value">{{ realtime.activeOrders ?? 156 }}</span>
            <span class="agg-unit">单</span>
            <span class="agg-label">活跃订单</span>
          </div>
          <div class="agg-card">
            <span class="agg-value">{{ realtime.todayDelivered ?? 89 }}</span>
            <span class="agg-unit">单</span>
            <span class="agg-label">今日已送达</span>
          </div>
          <div class="agg-card">
            <span class="agg-value">{{ realtime.avgSpeed ?? 65 }}</span>
            <span class="agg-unit">%</span>
            <span class="agg-label">平均效率</span>
          </div>
        </div>
        <div class="map-wrap">
          <div id="screen-map" class="screen-map"></div>
          <div class="map-overlay-title">实时车辆分布</div>
        </div>
      </main>

      <!-- 右列 -->
      <aside class="panel panel-right">
        <section class="block capacity-block">
          <div class="block-title">全链智享 · 实时运力</div>
          <div class="doughnut-row">
            <div class="doughnut-wrap">
              <div ref="capacityChartRef" class="doughnut-chart"></div>
              <div class="doughnut-legend">运行 75% / 空闲 25%</div>
            </div>
          </div>
        </section>

        <section class="block ontime-block">
          <div class="block-title">准时到达情况</div>
          <div ref="ontimeGaugeRef" class="ontime-gauge"></div>
        </section>

        <section class="block warning-block">
          <div class="block-title">异常预警</div>
          <div class="warning-list">
            <div
              v-for="(item, i) in warningList"
              :key="item.id || i"
              class="warning-item"
            >
              <span class="w-type">{{ warningTypeLabel(item.type) }}</span>
              <span class="w-desc">{{ item.description || item.vehicle }}</span>
            </div>
          </div>
        </section>
      </aside>
    </div>

    <!-- 底部滚动条 -->
    <div class="screen-ticker">
      <span class="ticker-label">政策直达：</span>
      <span class="ticker-text">{{ tickerText }}</span>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, onUnmounted, computed } from 'vue'
import * as echarts from 'echarts'
import dayjs from 'dayjs'
import 'dayjs/locale/zh-cn'
import AMapLoader from '@amap/amap-jsapi-loader'
import {
  getDashboardStats,
  getRealtimeData,
  getAlertStats
} from '@/api/modules/dashboard'

dayjs.locale('zh-cn')

// 时间
const nowDate = ref('')
const nowWeek = ref('')
const nowTime = ref('')
let timeTimer = null
const updateTime = () => {
  const d = dayjs()
  nowDate.value = d.format('YYYY年MM月DD日')
  nowWeek.value = d.format('dddd')
  nowTime.value = d.format('HH:mm:ss')
}
onMounted(() => {
  updateTime()
  timeTimer = setInterval(updateTime, 1000)
})
onUnmounted(() => {
  if (timeTimer) clearInterval(timeTimer)
})

// 数据
const stats = ref({})
const realtime = ref({})
const warningList = ref([])
const tickerText = ref('系统运行正常 · 智能调度已启用')

const warningTypeLabel = (type) => {
  const map = { timeout: '超时预警', vehicle: '车辆异常', temperature: '货物异常' }
  return map[type] || type || '预警'
}

const fetchData = async () => {
  try {
    const [statsRes, realtimeRes, warnRes] = await Promise.all([
      getDashboardStats().then(r => r?.data ?? r),
      getRealtimeData().then(r => r?.data ?? r),
      getAlertStats({ page: 1, pageSize: 5 }).then(r => r?.data ?? r?.list ?? r ?? [])
    ])
    if (statsRes && typeof statsRes === 'object') {
      stats.value = {
        todayOrders: statsRes.todayOrders,
        vehiclesOnRoad: statsRes.vehiclesOnRoad ?? statsRes.activeVehicles,
        ontimeRate: statsRes.ontimeRate ?? (statsRes.onTimeRate != null ? statsRes.onTimeRate + '%' : undefined),
        abnormalWarnings: statsRes.abnormalWarnings ?? statsRes.warningCount
      }
    }
    if (realtimeRes && typeof realtimeRes === 'object') realtime.value = realtimeRes
    if (Array.isArray(warnRes)) warningList.value = warnRes
    else if (warnRes?.list) warningList.value = warnRes.list
    else warningList.value = []
  } catch (e) {
    console.warn('大屏数据拉取失败，使用默认', e)
    stats.value = {
      todayOrders: '1,245',
      vehiclesOnRoad: '356',
      ontimeRate: '98.7%',
      abnormalWarnings: '23'
    }
    realtime.value = { activeOrders: 156, todayDelivered: 89, avgSpeed: 65 }
    warningList.value = [
      { id: 1, type: '超时预警', description: '配送时间超过预计1小时' },
      { id: 2, type: '车辆异常', description: '车辆GPS信号丢失' }
    ]
  }
}

// 图表
const orderGaugeRef = ref(null)
const vehicleGaugeRef = ref(null)
const leftTrendRef = ref(null)
const capacityChartRef = ref(null)
const ontimeGaugeRef = ref(null)

const chartTheme = {
  color: ['#00d4ff', '#00ff88', '#a855f7', '#f59e0b'],
  backgroundColor: 'transparent',
  textStyle: { color: 'rgba(176, 196, 222, 0.95)', fontFamily: 'inherit' }
}

const initOrderGauge = () => {
  if (!orderGaugeRef.value) return
  const ch = echarts.init(orderGaugeRef.value, null, { renderer: 'canvas' })
  ch.setOption({
    series: [{
      type: 'gauge',
      startAngle: 200,
      endAngle: -20,
      min: 0,
      max: 100,
      progress: { show: true, width: 12, itemStyle: { color: '#00d4ff' } },
      axisLine: { lineStyle: { width: 12, color: [[1, 'rgba(0,212,255,0.15)']] } },
      axisTick: { show: false },
      splitLine: { show: false },
      axisLabel: { show: false },
      anchor: { show: false },
      title: { show: false },
      detail: {
        valueAnimation: true,
        offsetCenter: [0, '0%'],
        fontSize: 18,
        fontWeight: 'bold',
        color: '#00d4ff',
        formatter: '{value}%'
      },
      data: [{ value: 92 }]
    }]
  })
}

const initVehicleGauge = () => {
  if (!vehicleGaugeRef.value) return
  const ch = echarts.init(vehicleGaugeRef.value, null, { renderer: 'canvas' })
  ch.setOption({
    series: [{
      type: 'gauge',
      startAngle: 200,
      endAngle: -20,
      min: 0,
      max: 100,
      progress: { show: true, width: 12, itemStyle: { color: '#00ff88' } },
      axisLine: { lineStyle: { width: 12, color: [[1, 'rgba(0,255,136,0.15)']] } },
      axisTick: { show: false },
      splitLine: { show: false },
      axisLabel: { show: false },
      anchor: { show: false },
      title: { show: false },
      detail: {
        valueAnimation: true,
        offsetCenter: [0, '0%'],
        fontSize: 18,
        fontWeight: 'bold',
        color: '#00ff88',
        formatter: '{value}%'
      },
      data: [{ value: 78 }]
    }]
  })
}

const initLeftTrend = () => {
  if (!leftTrendRef.value) return
  const ch = echarts.init(leftTrendRef.value, null, { renderer: 'canvas' })
  const x = ['00:00', '04:00', '08:00', '12:00', '16:00', '20:00', '24:00']
  ch.setOption({
    grid: { left: 28, right: 16, top: 12, bottom: 24 },
    xAxis: { type: 'category', data: x, axisLine: { lineStyle: { color: 'rgba(0,212,255,0.4)' } }, axisLabel: { color: 'rgba(176,196,222,0.8)' } },
    yAxis: { type: 'value', splitLine: { lineStyle: { color: 'rgba(0,212,255,0.1)' } }, axisLabel: { color: 'rgba(176,196,222,0.8)' } },
    series: [
      { type: 'line', smooth: true, data: [120, 200, 150, 80, 70, 110, 130], lineStyle: { color: '#00d4ff' }, areaStyle: { color: 'rgba(0,212,255,0.15)' } }
    ]
  })
}

const initCapacityChart = () => {
  if (!capacityChartRef.value) return
  const ch = echarts.init(capacityChartRef.value, null, { renderer: 'canvas' })
  ch.setOption({
    series: [{
      type: 'pie',
      radius: ['55%', '75%'],
      center: ['50%', '50%'],
      avoidLabelOverlap: false,
      itemStyle: { borderColor: '#0b1630', borderWidth: 2 },
      label: { show: false },
      data: [
        { value: 75, name: '运行', itemStyle: { color: '#00ff88' } },
        { value: 25, name: '空闲', itemStyle: { color: '#a855f7' } }
      ]
    }]
  })
}

const initOntimeGauge = () => {
  if (!ontimeGaugeRef.value) return
  const ch = echarts.init(ontimeGaugeRef.value, null, { renderer: 'canvas' })
  ch.setOption({
    series: [{
      type: 'gauge',
      startAngle: 200,
      endAngle: -20,
      min: 0,
      max: 100,
      progress: { show: true, width: 14, itemStyle: { color: '#00d4ff' } },
      axisLine: { lineStyle: { width: 14, color: [[1, 'rgba(0,212,255,0.12)']] } },
      axisTick: { show: false },
      splitLine: { show: false },
      axisLabel: { show: false },
      anchor: { show: false },
      title: { show: false },
      detail: {
        valueAnimation: true,
        offsetCenter: [0, '0%'],
        fontSize: 22,
        fontWeight: 'bold',
        color: '#00d4ff',
        formatter: '{value}%\n按时率'
      },
      data: [{ value: 98.7 }]
    }]
  })
}

const initMap = async () => {
  const container = document.getElementById('screen-map')
  if (!container) return
  const key = import.meta.env.VITE_AMAP_KEY
  if (!key) {
    container.innerHTML = '<div class="map-placeholder"><span>请配置 VITE_AMAP_KEY</span></div>'
    return
  }
  try {
    const AMap = await AMapLoader.load({
      key,
      version: import.meta.env.VITE_AMAP_VERSION || '2.0',
      plugins: ['AMap.ToolBar', 'AMap.Scale']
    })
    new AMap.Map('screen-map', {
      zoom: 11,
      center: [116.397428, 39.90923],
      mapStyle: 'amap://styles/dark'
    })
  } catch (err) {
    console.error('地图加载失败', err)
    container.innerHTML = '<div class="map-placeholder"><span>地图加载失败</span></div>'
  }
}

onMounted(async () => {
  await fetchData()
  setTimeout(() => {
    initOrderGauge()
    initVehicleGauge()
    initLeftTrend()
    initCapacityChart()
    initOntimeGauge()
    initMap()
  }, 100)
})
</script>

<style lang="scss" scoped>
.data-screen {
  min-height: 100vh;
  background: linear-gradient(180deg, #0a1628 0%, #0f1729 50%, #0a1628 100%);
  color: rgba(176, 196, 222, 0.95);
  font-family: 'Orbitron', 'Share Tech Mono', 'JetBrains Mono', 'Consolas', sans-serif;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.screen-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 24px;
  background: linear-gradient(90deg, rgba(0, 212, 255, 0.06) 0%, transparent 50%, rgba(168, 85, 247, 0.06) 100%);
  border-bottom: 1px solid rgba(0, 212, 255, 0.2);
  flex-shrink: 0;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 16px;
  font-variant-numeric: tabular-nums;

  .digital-date { font-size: 14px; color: #00d4ff; }
  .digital-week { font-size: 13px; color: rgba(176, 196, 222, 0.9); }
  .digital-time {
    font-size: 20px;
    font-weight: 700;
    color: #00ff88;
    text-shadow: 0 0 12px rgba(0, 255, 136, 0.5);
  }
}

.header-center {
  text-align: center;

  .screen-title {
    margin: 0;
    font-size: 26px;
    font-weight: 700;
    letter-spacing: 4px;
    background: linear-gradient(90deg, #00d4ff, #00ff88);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
    text-shadow: 0 0 30px rgba(0, 212, 255, 0.3);
  }
  .screen-subtitle {
    margin: 4px 0 0;
    font-size: 12px;
    color: rgba(176, 196, 222, 0.7);
    letter-spacing: 2px;
  }
}

.header-right {
  display: flex;
  align-items: center;
  gap: 16px;

  .weather-tag {
    padding: 4px 12px;
    border-radius: 4px;
    background: rgba(0, 212, 255, 0.15);
    color: #00d4ff;
    font-size: 12px;
  }
  .back-link {
    color: #00ff88;
    text-decoration: none;
    font-size: 13px;
    &:hover { text-decoration: underline; }
  }
}

.screen-body {
  flex: 1;
  display: grid;
  grid-template-columns: 320px 1fr 320px;
  gap: 16px;
  padding: 16px;
  min-height: 0;
}

.panel {
  display: flex;
  flex-direction: column;
  gap: 16px;
  min-height: 0;
}

.block {
  background: rgba(10, 22, 40, 0.7);
  border: 1px solid rgba(0, 212, 255, 0.15);
  border-radius: 8px;
  padding: 14px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
}

.block-title {
  font-size: 13px;
  color: #00d4ff;
  margin-bottom: 10px;
  padding-bottom: 6px;
  border-bottom: 1px solid rgba(0, 212, 255, 0.2);
  display: flex;
  align-items: center;
  gap: 6px;

  .title-icon {
    width: 4px;
    height: 14px;
    background: linear-gradient(180deg, #00d4ff, #00ff88);
    border-radius: 2px;
  }
}

.overview-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
}

.overview-item {
  text-align: center;
  padding: 10px;
  background: rgba(0, 212, 255, 0.06);
  border-radius: 6px;
  border: 1px solid rgba(0, 212, 255, 0.1);

  .overview-value {
    font-size: 22px;
    font-weight: 700;
    color: #00ff88;
    text-shadow: 0 0 10px rgba(0, 255, 136, 0.3);
    font-variant-numeric: tabular-nums;
  }
  .overview-label {
    font-size: 11px;
    color: rgba(176, 196, 222, 0.8);
    margin-top: 4px;
  }
}

.gauge-row {
  display: flex;
  gap: 12px;
  justify-content: space-around;
}

.gauge-wrap, .doughnut-wrap {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;

  .gauge-chart, .doughnut-chart { width: 100%; height: 100px; }
  .gauge-label, .doughnut-legend {
    font-size: 11px;
    color: rgba(176, 196, 222, 0.8);
    margin-top: 4px;
  }
}

.mini-chart { height: 120px; width: 100%; }

.ontime-gauge { height: 160px; width: 100%; }

.panel-center {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.center-cards {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
}

.agg-card {
  text-align: center;
  padding: 14px;
  background: linear-gradient(145deg, rgba(0, 212, 255, 0.1), rgba(168, 85, 247, 0.08));
  border: 1px solid rgba(0, 212, 255, 0.25);
  border-radius: 8px;

  .agg-value {
    font-size: 28px;
    font-weight: 700;
    color: #fff;
    text-shadow: 0 0 16px rgba(0, 212, 255, 0.5);
    font-variant-numeric: tabular-nums;
  }
  .agg-unit { font-size: 14px; color: #00d4ff; margin-left: 2px; }
  .agg-label {
    display: block;
    font-size: 12px;
    color: rgba(176, 196, 222, 0.8);
    margin-top: 4px;
  }
}

.map-wrap {
  flex: 1;
  min-height: 280px;
  position: relative;
  border-radius: 8px;
  overflow: hidden;
  border: 1px solid rgba(0, 212, 255, 0.2);
}

.screen-map {
  width: 100%;
  height: 100%;
  min-height: 280px;
}

.map-placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(145deg, rgba(0, 212, 255, 0.15), rgba(168, 85, 247, 0.1));
  color: rgba(176, 196, 222, 0.8);
}

.map-overlay-title {
  position: absolute;
  top: 10px;
  left: 10px;
  font-size: 12px;
  color: #00d4ff;
  text-shadow: 0 0 8px rgba(0, 212, 255, 0.5);
}

.warning-list {
  max-height: 160px;
  overflow-y: auto;
}

.warning-item {
  padding: 8px 10px;
  margin-bottom: 6px;
  background: rgba(245, 108, 108, 0.08);
  border-left: 3px solid rgba(245, 108, 108, 0.6);
  border-radius: 4px;
  font-size: 12px;

  .w-type { color: #f59e0b; margin-right: 6px; }
  .w-desc { color: rgba(176, 196, 222, 0.9); }
}

.screen-ticker {
  flex-shrink: 0;
  padding: 8px 24px;
  background: rgba(0, 212, 255, 0.08);
  border-top: 1px solid rgba(0, 212, 255, 0.15);
  font-size: 12px;
  color: rgba(176, 196, 222, 0.85);

  .ticker-label { color: #00d4ff; margin-right: 8px; }
}
</style>
