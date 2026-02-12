<template>
  <div class="dashboard-container">
    <!-- 顶部双卡片布局 - 卡片缩小，图标放大，文字清晰 -->
    <div class="dashboard-header">
      <!-- 左侧：数据统计卡片 - 十字布局 - 卡片缩小，图标放大 -->
      <el-card class="stats-card">
        <div class="stats-grid">
          <!-- 上 -->
          <div class="stat-item top">
            <div class="stat-icon" style="background: #409EFF;">
              <el-icon><ShoppingCart /></el-icon>
            </div>
            <div class="stat-content">
              <div class="stat-number">{{ statsData.todayOrders || '1,245' }}</div>
              <div class="stat-label">今日订单</div>
            </div>
            <div class="stat-trend">
              <span class="trend-up">{{ statsData.orderGrowth || '+12.5%' }}</span>
              <el-icon><TrendCharts /></el-icon>
            </div>
          </div>
          
          <!-- 左 -->
          <div class="stat-item left">
            <div class="stat-icon" style="background: #67C23A;">
              <el-icon><Van /></el-icon>
            </div>
            <div class="stat-content">
              <div class="stat-number">{{ statsData.vehiclesOnRoad || '356' }}</div>
              <div class="stat-label">在途车辆</div>
            </div>
            <div class="stat-trend">
              <span class="trend-up">{{ statsData.vehicleGrowth || '+8.3%' }}</span>
              <el-icon><TrendCharts /></el-icon>
            </div>
          </div>
          
          <!-- 中 -->
          <div class="stat-item center">
            <div class="center-logo">
              <el-icon class="logo-icon"><Odometer /></el-icon>
            </div>
          </div>
          
          <!-- 右 -->
          <div class="stat-item right">
            <div class="stat-icon" style="background: #E6A23C;">
              <el-icon><Clock /></el-icon>
            </div>
            <div class="stat-content">
              <div class="stat-number">{{ statsData.ontimeRate || '98.7%' }}</div>
              <div class="stat-label">准时率</div>
            </div>
            <div class="stat-trend">
              <span class="trend-down">{{ statsData.rateChange || '-0.3%' }}</span>
              <el-icon><SortDown /></el-icon>
            </div>
          </div>
          
          <!-- 下 -->
          <div class="stat-item bottom">
            <div class="stat-icon" style="background: #F56C6C;">
              <el-icon><Warning /></el-icon>
            </div>
            <div class="stat-content">
              <div class="stat-number">{{ statsData.abnormalWarnings || '23' }}</div>
              <div class="stat-label">异常预警</div>
            </div>
            <div class="stat-trend">
              <span class="trend-up">{{ statsData.warningIncrease || '+2' }}</span>
              <el-icon><Warning /></el-icon>
            </div>
          </div>
        </div>
      </el-card>

      <!-- 右侧：快捷操作卡片 -->
      <el-card class="quick-actions-card">
        <template #header>
          <div class="card-header">
            <h3>快捷操作</h3>
            <span class="header-tip">常用功能</span>
          </div>
        </template>
        <div class="quick-actions-grid">
          <div class="action-item" @click="goToOrderCreate">
            <div class="action-icon" style="background: rgba(64, 158, 255, 0.12); color: #409EFF;">
              <el-icon><DocumentAdd /></el-icon>
            </div>
            <span class="action-label">新建订单</span>
          </div>
          <div class="action-item" @click="goToDispatch">
            <div class="action-icon" style="background: rgba(103, 194, 58, 0.12); color: #67C23A;">
              <el-icon><MapLocation /></el-icon>
            </div>
            <span class="action-label">配送调度</span>
          </div>
          <div class="action-item" @click="goToMap">
            <div class="action-icon" style="background: rgba(144, 147, 153, 0.12); color: #909399;">
              <el-icon><Place /></el-icon>
            </div>
            <span class="action-label">地图监控</span>
          </div>
          <div class="action-item" @click="goToReport">
            <div class="action-icon" style="background: rgba(230, 162, 60, 0.12); color: #E6A23C;">
              <el-icon><DataAnalysis /></el-icon>
            </div>
            <span class="action-label">数据报表</span>
          </div>
          <div class="action-item" @click="goToProfile">
            <div class="action-icon" style="background: rgba(245, 108, 108, 0.12); color: #F56C6C;">
              <el-icon><User /></el-icon>
            </div>
            <span class="action-label">个人中心</span>
          </div>
          <div class="action-item" @click="goToSettings">
            <div class="action-icon" style="background: rgba(64, 158, 255, 0.12); color: #409EFF;">
              <el-icon><Setting /></el-icon>
            </div>
            <span class="action-label">系统设置</span>
          </div>
          <div class="action-item" @click="goToDataScreen">
            <div class="action-icon" style="background: rgba(0, 212, 255, 0.15); color: #00d4ff;">
              <el-icon><Monitor /></el-icon>
            </div>
            <span class="action-label">可视化大屏</span>
          </div>
        </div>
      </el-card>
    </div>
    
    <!-- 图表区域 -->
    <div class="dashboard-content">
      <div class="chart-row">
        <!-- 订单趋势图 -->
        <el-card class="chart-card">
          <template #header>
            <div class="card-header">
              <h3>订单趋势分析</h3>
              <div class="filter-controls">
                <el-radio-group v-model="trendParams.type" size="small" @change="fetchTrendData">
                  <el-radio-button label="day">日</el-radio-button>
                  <el-radio-button label="week">周</el-radio-button>
                  <el-radio-button label="month">月</el-radio-button>
                </el-radio-group>
                <el-date-picker
                  v-model="trendParams.dateRange"
                  type="daterange"
                  range-separator="至"
                  start-placeholder="开始"
                  end-placeholder="结束"
                  size="small"
                  :default-value="[new Date(), new Date(Date.now() + 86400000)]"
                  @change="fetchTrendData"
                />
                <el-button 
                  size="small" 
                  type="primary" 
                  :icon="Download" 
                  @click="() => showExportDialog('trend')"
                >
                  导出
                </el-button>
              </div>
            </div>
          </template>
          <div class="chart-container">
            <v-chart id="trendChart" :option="orderTrendOption" style="height: 260px;" ref="trendChartRef" />
          </div>
        </el-card>
        
        <!-- 城市分布图 -->
        <el-card class="chart-card">
          <template #header>
            <div class="card-header">
              <h3>城市订单分布</h3>
              <div class="filter-controls">
                <el-select v-model="cityParams.metric" size="small" style="width: 100px;" @change="fetchCityData">
                  <el-option label="订单量" value="count" />
                  <el-option label="配送金额" value="amount" />
                  <el-option label="完成率" value="rate" />
                </el-select>
                <el-date-picker
                  v-model="cityParams.dateRange"
                  type="daterange"
                  range-separator="至"
                  start-placeholder="开始"
                  end-placeholder="结束"
                  size="small"
                  :default-value="[new Date(), new Date(Date.now() + 86400000)]"
                  @change="fetchCityData"
                />
                <el-button 
                  size="small" 
                  type="primary" 
                  :icon="Download" 
                  @click="() => showExportDialog('city')"
                >
                  导出
                </el-button>
              </div>
            </div>
          </template>
          <div class="chart-container">
            <v-chart id="cityChart" :option="cityDistributionOption" style="height: 260px;" ref="cityChartRef" />
          </div>
        </el-card>
      </div>
      
      <div class="chart-row">
        <!-- 配送效率图 -->
        <el-card class="chart-card">
          <template #header>
            <div class="card-header">
              <h3>配送效率分析</h3>
              <div class="filter-controls">
                <el-date-picker
                  v-model="efficiencyParams.dateRange"
                  type="daterange"
                  range-separator="至"
                  start-placeholder="开始"
                  end-placeholder="结束"
                  size="small"
                  :default-value="[new Date(), new Date(Date.now() + 86400000)]"
                  @change="fetchEfficiencyData"
                />
                <el-select v-model="efficiencyParams.metric" size="small" style="width: 100px;" @change="fetchEfficiencyData">
                  <el-option label="准时率" value="ontime" />
                  <el-option label="完成率" value="complete" />
                  <el-option label="异常率" value="error" />
                </el-select>
                <el-button 
                  size="small" 
                  type="primary" 
                  :icon="Download" 
                  @click="() => showExportDialog('efficiency')"
                >
                  导出
                </el-button>
              </div>
            </div>
          </template>
          <div class="chart-container">
            <v-chart id="efficiencyChart" :option="efficiencyOption" style="height: 260px;" ref="efficiencyChartRef" />
          </div>
        </el-card>
        
        <!-- 实时地图 -->
        <el-card class="chart-card">
          <template #header>
            <div class="card-header">
              <h3>实时车辆分布</h3>
              <div class="map-controls">
                <el-select v-model="mapParams.city" size="small" style="width: 100px;" @change="refreshMap">
                  <el-option label="北京" value="beijing" />
                  <el-option label="上海" value="shanghai" />
                  <el-option label="广州" value="guangzhou" />
                  <el-option label="深圳" value="shenzhen" />
                </el-select>
                <el-select v-model="mapParams.vehicleType" size="small" style="width: 100px;" placeholder="车辆类型" @change="refreshMap">
                  <el-option label="全部" value="all" />
                  <el-option label="货车" value="truck" />
                  <el-option label="面包车" value="van" />
                  <el-option label="冷藏车" value="cold" />
                </el-select>
                <el-button size="small" :icon="Refresh" @click="refreshMap">刷新</el-button>
                <el-button size="small" :icon="FullScreen" @click="fullscreenMap">全屏</el-button>
                <el-button 
                  size="small" 
                  type="primary" 
                  :icon="Download" 
                  @click="() => showExportDialog('map')"
                >
                  导出
                </el-button>
              </div>
            </div>
          </template>
          <div class="chart-container">
            <div id="realtime-map" style="height: 260px;"></div>
          </div>
        </el-card>
      </div>
      
      <!-- 预警统计 - 带分页和导出 -->
      <el-card class="warning-card">
        <template #header>
          <div class="card-header">
            <h3>异常预警统计</h3>
            <div class="filter-controls">
              <el-select v-model="warningParams.type" size="small" style="width: 120px;" @change="fetchWarningData">
                <el-option label="全部类型" value="all" />
                <el-option label="超时预警" value="超时预警" />
                <el-option label="车辆异常" value="车辆异常" />
                <el-option label="货物异常" value="货物异常" />
              </el-select>
              <el-select v-model="warningParams.status" size="small" style="width: 100px;" @change="fetchWarningData">
                <el-option label="全部状态" value="all" />
                <el-option label="未处理" value="未处理" />
                <el-option label="处理中" value="处理中" />
                <el-option label="已处理" value="已处理" />
              </el-select>
              <el-date-picker
                v-model="warningParams.dateRange"
                type="daterange"
                range-separator="至"
                start-placeholder="开始"
                end-placeholder="结束"
                size="small"
                :default-value="[new Date(), new Date(Date.now() + 86400000)]"
                @change="fetchWarningData"
              />
              <el-button 
                size="small" 
                type="primary" 
                :icon="Download" 
                @click="() => showExportDialog('warning')"
              >
                导出
              </el-button>
            </div>
          </div>
        </template>
        <div class="table-container">
          <el-table :data="warningTableData" style="width: 100%" height="200" v-loading="warningLoading">
            <el-table-column prop="time" label="时间" width="160" />
            <el-table-column prop="type" label="类型" width="100">
              <template #default="{ row }">
                <el-tag :type="getWarningType(row.type)" size="small">{{ row.type }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="vehicle" label="车辆" width="100" />
            <el-table-column prop="location" label="位置" show-overflow-tooltip />
            <el-table-column prop="description" label="描述" show-overflow-tooltip />
            <el-table-column prop="status" label="状态" width="90">
              <template #default="{ row }">
                <el-tag :type="row.status === '已处理' ? 'success' : row.status === '处理中' ? 'warning' : 'danger'" size="small">
                  {{ row.status }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="80" fixed="right">
              <template #default="{ row }">
                <el-button size="small" text @click="handleWarning(row)">处理</el-button>
              </template>
            </el-table-column>
          </el-table>
          
          <!-- 分页 -->
          <div class="pagination-container">
            <Pagination
              :current-page="warningParams.page"
              :page-size="warningParams.pageSize"
              :total="warningTotal"
              :page-sizes="[10, 20, 50, 100]"
              @size-change="handlePageSizeChange"
              @current-change="handlePageChange"
            />
          </div>
        </div>
      </el-card>
    </div>
  </div>
</template>

<script setup>
import AMapLoader from '@amap/amap-jsapi-loader'
import { ref, reactive, onMounted, computed, watch, h } from 'vue'
import { useRouter } from 'vue-router'
import { use } from 'echarts/core'
import { CanvasRenderer } from 'echarts/renderers'
import { LineChart, BarChart } from 'echarts/charts'
import {
  TitleComponent,
  TooltipComponent,
  LegendComponent,
  GridComponent
} from 'echarts/components'
import VChart from 'vue-echarts'
import dayjs from 'dayjs'
import { ElMessageBox, ElMessage } from 'element-plus'
import Pagination from '@/components/common/Pagination.vue'

// 导入导出相关库
import * as XLSX from 'xlsx'
import { saveAs } from 'file-saver'
import jsPDF from 'jspdf'
import 'jspdf-autotable'
import html2canvas from 'html2canvas'
import JSZip from 'jszip'

// 图标导入
import {
  ShoppingCart,
  Van,
  Clock,
  Warning,
  TrendCharts,
  SortDown,
  Refresh,
  FullScreen,
  DocumentAdd,
  MapLocation,
  Place,
  DataAnalysis,
  User,
  Odometer,
  Setting,
  Download,
  Monitor
} from '@element-plus/icons-vue'

const router = useRouter()

// 注册ECharts组件
use([
  CanvasRenderer,
  LineChart,
  BarChart,
  TitleComponent,
  TooltipComponent,
  LegendComponent,
  GridComponent
])

// 图表ref
const trendChartRef = ref(null)
const cityChartRef = ref(null)
const efficiencyChartRef = ref(null)

// ==================== API 请求方法（预留后端接口）====================
// 获取统计数据
const fetchStatsDataAPI = async (params) => {
  console.log('📊 请求统计数据:', params)
  return {
    todayOrders: '1,245',
    orderGrowth: '+12.5%',
    vehiclesOnRoad: '356',
    vehicleGrowth: '+8.3%',
    ontimeRate: '98.7%',
    rateChange: '-0.3%',
    abnormalWarnings: '23',
    warningIncrease: '+2'
  }
}

// 获取订单趋势数据
const fetchTrendDataAPI = async (params) => {
  console.log('📈 请求订单趋势:', params)
  if (params.type === 'day') {
    return {
      xAxis: ['00:00', '04:00', '08:00', '12:00', '16:00', '20:00', '24:00'],
      series: [
        { name: '订单量', data: [120, 200, 150, 80, 70, 110, 130] },
        { name: '完成量', data: [100, 180, 130, 60, 50, 90, 110] },
        { name: '异常量', data: [20, 20, 20, 20, 20, 20, 20] }
      ]
    }
  } else if (params.type === 'week') {
    return {
      xAxis: ['周一', '周二', '周三', '周四', '周五', '周六', '周日'],
      series: [
        { name: '订单量', data: [850, 920, 880, 950, 1100, 780, 690] },
        { name: '完成量', data: [780, 850, 800, 880, 1020, 720, 640] },
        { name: '异常量', data: [70, 70, 80, 70, 80, 60, 50] }
      ]
    }
  } else {
    return {
      xAxis: ['第1周', '第2周', '第3周', '第4周'],
      series: [
        { name: '订单量', data: [3200, 3500, 3800, 4100] },
        { name: '完成量', data: [3000, 3300, 3600, 3900] },
        { name: '异常量', data: [200, 200, 200, 200] }
      ]
    }
  }
}

// 获取城市分布数据
const fetchCityDataAPI = async (params) => {
  console.log('🏙️ 请求城市分布:', params)
  let data = []
  let yAxisName = ''
  if (params.metric === 'count') {
    yAxisName = '订单量(单)'
    data = [500, 450, 400, 350, 300, 250, 200, 150]
  } else if (params.metric === 'amount') {
    yAxisName = '配送金额(万)'
    data = [850, 780, 720, 690, 580, 490, 380, 290]
  } else {
    yAxisName = '完成率(%)'
    data = [98, 97, 96, 95, 94, 93, 92, 91]
  }
  return {
    xAxis: ['北京', '上海', '广州', '深圳', '杭州', '成都', '武汉', '南京'],
    yAxisName,
    series: { 
      name: params.metric === 'count' ? '订单量' : params.metric === 'amount' ? '配送金额' : '完成率', 
      data 
    }
  }
}

// 获取配送效率数据
const fetchEfficiencyDataAPI = async (params) => {
  console.log('⏱️ 请求配送效率:', params)
  let data = []
  let yAxisName = ''
  let yAxisMin = 0
  let yAxisMax = 100
  
  if (params.metric === 'ontime') {
    yAxisName = '准时率(%)'
    yAxisMin = 80
    yAxisMax = 100
    data = [85, 88, 90, 92, 95, 93, 91]
  } else if (params.metric === 'complete') {
    yAxisName = '完成率(%)'
    yAxisMin = 90
    yAxisMax = 100
    data = [92, 93, 94, 95, 96, 94, 93]
  } else {
    yAxisName = '异常率(%)'
    yAxisMin = 0
    yAxisMax = 15
    data = [8, 7, 6, 5, 4, 6, 7]
  }
  
  return {
    xAxis: ['周一', '周二', '周三', '周四', '周五', '周六', '周日'],
    yAxisName,
    yAxisMin,
    yAxisMax,
    series: { name: '配送效率', data }
  }
}

// 获取预警列表
const fetchWarningDataAPI = async (params) => {
  console.log('⚠️ 请求预警数据:', params)
  
  const mockData = [
    { id: 1, time: dayjs().format('YYYY-MM-DD HH:mm:ss'), type: '超时预警', vehicle: '沪A12345', location: '上海市浦东新区', description: '配送时间超过预计1小时', status: '未处理' },
    { id: 2, time: dayjs().subtract(1, 'hour').format('YYYY-MM-DD HH:mm:ss'), type: '车辆异常', vehicle: '京B67890', location: '北京市朝阳区', description: '车辆GPS信号丢失', status: '处理中' },
    { id: 3, time: dayjs().subtract(2, 'hour').format('YYYY-MM-DD HH:mm:ss'), type: '货物异常', vehicle: '粤C54321', location: '广州市天河区', description: '货物温度异常', status: '已处理' },
    { id: 4, time: dayjs().subtract(3, 'hour').format('YYYY-MM-DD HH:mm:ss'), type: '超时预警', vehicle: '浙D98765', location: '杭州市西湖区', description: '配送时间超过预计30分钟', status: '未处理' },
    { id: 5, time: dayjs().subtract(4, 'hour').format('YYYY-MM-DD HH:mm:ss'), type: '车辆异常', vehicle: '川E12345', location: '成都市锦江区', description: '车辆油量不足', status: '已处理' },
    { id: 6, time: dayjs().subtract(5, 'hour').format('YYYY-MM-DD HH:mm:ss'), type: '超时预警', vehicle: '苏F67890', location: '苏州市工业园区', description: '配送时间超过预计45分钟', status: '处理中' },
    { id: 7, time: dayjs().subtract(6, 'hour').format('YYYY-MM-DD HH:mm:ss'), type: '货物异常', vehicle: '鲁G12345', location: '青岛市崂山区', description: '货物破损', status: '未处理' },
    { id: 8, time: dayjs().subtract(7, 'hour').format('YYYY-MM-DD HH:mm:ss'), type: '超时预警', vehicle: '豫H67890', location: '郑州市金水区', description: '配送时间超过预计20分钟', status: '处理中' },
    { id: 9, time: dayjs().subtract(8, 'hour').format('YYYY-MM-DD HH:mm:ss'), type: '车辆异常', vehicle: '冀I12345', location: '石家庄市裕华区', description: '车辆故障', status: '未处理' },
    { id: 10, time: dayjs().subtract(9, 'hour').format('YYYY-MM-DD HH:mm:ss'), type: '超时预警', vehicle: '晋J67890', location: '太原市小店区', description: '配送时间超过预计50分钟', status: '已处理' },
    { id: 11, time: dayjs().subtract(10, 'hour').format('YYYY-MM-DD HH:mm:ss'), type: '货物异常', vehicle: '陕K12345', location: '西安市雁塔区', description: '货物温度异常', status: '未处理' },
    { id: 12, time: dayjs().subtract(11, 'hour').format('YYYY-MM-DD HH:mm:ss'), type: '超时预警', vehicle: '甘L67890', location: '兰州市城关区', description: '配送时间超过预计15分钟', status: '处理中' }
  ]
  
  // 按类型过滤
  let filtered = mockData
  if (params.type && params.type !== 'all') {
    filtered = filtered.filter(item => item.type === params.type)
  }
  
  // 按状态过滤
  if (params.status && params.status !== 'all') {
    filtered = filtered.filter(item => item.status === params.status)
  }
  
  // 按日期过滤（含起止日）
  if (params.startDate && params.endDate) {
    const start = dayjs(params.startDate).startOf('day')
    const end = dayjs(params.endDate).endOf('day')
    filtered = filtered.filter(item => {
      const itemDate = dayjs(item.time)
      return !itemDate.isBefore(start) && !itemDate.isAfter(end)
    })
  }
  
  // 分页
  const total = filtered.length
  const start = (params.page - 1) * params.pageSize
  const end = start + params.pageSize
  const list = filtered.slice(start, end)
  
  return { total, list }
}

// ==================== 响应式数据 ====================
const statsData = ref({})

const trendParams = reactive({
  type: 'day',
  dateRange: [dayjs().startOf('day').toDate(), dayjs().add(1, 'day').endOf('day').toDate()]
})

const cityParams = reactive({
  metric: 'count',
  dateRange: [dayjs().startOf('day').toDate(), dayjs().add(1, 'day').endOf('day').toDate()]
})

const efficiencyParams = reactive({
  metric: 'ontime',
  dateRange: [dayjs().startOf('day').toDate(), dayjs().add(1, 'day').endOf('day').toDate()]
})

const mapParams = reactive({
  city: 'beijing',
  vehicleType: 'all'
})

const warningParams = reactive({
  type: 'all',
  status: 'all',
  dateRange: [dayjs().startOf('day').toDate(), dayjs().add(1, 'day').endOf('day').toDate()],
  page: 1,
  pageSize: 10
})

const warningTableData = ref([])
const warningTotal = ref(0)
const warningLoading = ref(false)

// ==================== 图表配置 ====================
const orderTrendOption = reactive({
  color: ['#409EFF', '#67C23A', '#E6A23C'],
  tooltip: { trigger: 'axis' },
  legend: { data: ['订单量', '完成量', '异常量'] },
  grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
  xAxis: { type: 'category', boundaryGap: false, data: [] },
  yAxis: { type: 'value', name: '订单量' },
  series: [
    { name: '订单量', type: 'line', smooth: true, data: [] },
    { name: '完成量', type: 'line', smooth: true, data: [] },
    { name: '异常量', type: 'line', smooth: true, data: [] }
  ]
})

const cityDistributionOption = reactive({
  color: ['#409EFF'],
  tooltip: { trigger: 'axis' },
  grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
  xAxis: { type: 'category', data: [], axisLabel: { rotate: 30 } },
  yAxis: { type: 'value', name: '订单量(单)' },
  series: [{ name: '订单量', type: 'bar', barWidth: '60%', data: [] }]
})

const efficiencyOption = reactive({
  color: ['#67C23A'],
  tooltip: { trigger: 'axis' },
  grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
  xAxis: { type: 'category', data: [] },
  yAxis: { type: 'value', name: '准时率(%)', min: 80, max: 100 },
  series: [{ name: '配送效率', type: 'line', smooth: true, symbol: 'circle', data: [] }]
})

// ==================== 数据获取方法 ====================
const fetchStatsData = async () => {
  const params = { date: dayjs().format('YYYY-MM-DD') }
  const res = await fetchStatsDataAPI(params)
  statsData.value = res
}

const fetchTrendData = async () => {
  const params = {
    type: trendParams.type,
    startDate: dayjs(trendParams.dateRange[0]).format('YYYY-MM-DD'),
    endDate: dayjs(trendParams.dateRange[1]).format('YYYY-MM-DD')
  }
  const res = await fetchTrendDataAPI(params)
  
  orderTrendOption.xAxis.data = res.xAxis
  orderTrendOption.series[0].data = res.series[0].data
  orderTrendOption.series[1].data = res.series[1].data
  orderTrendOption.series[2].data = res.series[2].data
}

const fetchCityData = async () => {
  const params = {
    metric: cityParams.metric,
    startDate: dayjs(cityParams.dateRange[0]).format('YYYY-MM-DD'),
    endDate: dayjs(cityParams.dateRange[1]).format('YYYY-MM-DD')
  }
  const res = await fetchCityDataAPI(params)
  
  cityDistributionOption.xAxis.data = res.xAxis
  cityDistributionOption.yAxis.name = res.yAxisName
  cityDistributionOption.series[0].name = res.series.name
  cityDistributionOption.series[0].data = res.series.data
}

const fetchEfficiencyData = async () => {
  const params = {
    metric: efficiencyParams.metric,
    startDate: dayjs(efficiencyParams.dateRange[0]).format('YYYY-MM-DD'),
    endDate: dayjs(efficiencyParams.dateRange[1]).format('YYYY-MM-DD')
  }
  const res = await fetchEfficiencyDataAPI(params)
  
  efficiencyOption.xAxis.data = res.xAxis
  efficiencyOption.yAxis.name = res.yAxisName
  efficiencyOption.yAxis.min = res.yAxisMin
  efficiencyOption.yAxis.max = res.yAxisMax
  efficiencyOption.series[0].data = res.series.data
}

const fetchWarningData = async () => {
  warningLoading.value = true
  try {
    const params = {
      type: warningParams.type,
      status: warningParams.status,
      startDate: warningParams.dateRange ? dayjs(warningParams.dateRange[0]).format('YYYY-MM-DD') : null,
      endDate: warningParams.dateRange ? dayjs(warningParams.dateRange[1]).format('YYYY-MM-DD') : null,
      page: warningParams.page,
      pageSize: warningParams.pageSize
    }
    const res = await fetchWarningDataAPI(params)
    
    warningTableData.value = res.list
    warningTotal.value = res.total
  } finally {
    warningLoading.value = false
  }
}

// ==================== 导出报表功能（纯前端实现）====================

// 导出格式选择弹窗
const showExportDialog = (type) => {
  ElMessageBox({
    title: '导出报表',
    message: h('div', { style: 'padding: 20px 0;' }, [
      h('p', { style: 'margin-bottom: 20px; font-size: 14px; color: #1e293b; text-align: center;' }, 
        '请选择导出格式：'
      ),
      h('div', { style: 'display: flex; gap: 20px; justify-content: center; flex-wrap: wrap;' }, [
        // Excel
        h('div', {
          style: 'display: flex; flex-direction: column; align-items: center; cursor: pointer; padding: 16px; border-radius: 12px; transition: all 0.2s;',
          onClick: () => handleExport(type, 'excel'),
          onMouseenter: (e) => { e.currentTarget.style.backgroundColor = '#f1f5f9' },
          onMouseleave: (e) => { e.currentTarget.style.backgroundColor = 'transparent' }
        }, [
          h('div', { style: 'width: 64px; height: 64px; background: #e6f7e6; border-radius: 16px; display: flex; align-items: center; justify-content: center; margin-bottom: 8px;' }, [
            h('span', { style: 'font-size: 32px;' }, '📊')
          ]),
          h('span', { style: 'font-size: 14px; font-weight: 600; color: #1e293b;' }, 'Excel'),
          h('span', { style: 'font-size: 12px; color: #64748b; margin-top: 4px;' }, '.xlsx')
        ]),
        
        // PNG
        h('div', {
          style: 'display: flex; flex-direction: column; align-items: center; cursor: pointer; padding: 16px; border-radius: 12px; transition: all 0.2s;',
          onClick: () => handleExport(type, 'png'),
          onMouseenter: (e) => { e.currentTarget.style.backgroundColor = '#f1f5f9' },
          onMouseleave: (e) => { e.currentTarget.style.backgroundColor = 'transparent' }
        }, [
          h('div', { style: 'width: 64px; height: 64px; background: #fff0e6; border-radius: 16px; display: flex; align-items: center; justify-content: center; margin-bottom: 8px;' }, [
            h('span', { style: 'font-size: 32px;' }, '🖼️')
          ]),
          h('span', { style: 'font-size: 14px; font-weight: 600; color: #1e293b;' }, 'PNG'),
          h('span', { style: 'font-size: 12px; color: #64748b; margin-top: 4px;' }, '图片')
        ]),
        
        // PDF
        h('div', {
          style: 'display: flex; flex-direction: column; align-items: center; cursor: pointer; padding: 16px; border-radius: 12px; transition: all 0.2s;',
          onClick: () => handleExport(type, 'pdf'),
          onMouseenter: (e) => { e.currentTarget.style.backgroundColor = '#f1f5f9' },
          onMouseleave: (e) => { e.currentTarget.style.backgroundColor = 'transparent' }
        }, [
          h('div', { style: 'width: 64px; height: 64px; background: #ffe6e6; border-radius: 16px; display: flex; align-items: center; justify-content: center; margin-bottom: 8px;' }, [
            h('span', { style: 'font-size: 32px;' }, '📄')
          ]),
          h('span', { style: 'font-size: 14px; font-weight: 600; color: #1e293b;' }, 'PDF'),
          h('span', { style: 'font-size: 12px; color: #64748b; margin-top: 4px;' }, '文档')
        ]),
        
        // CSV
        h('div', {
          style: 'display: flex; flex-direction: column; align-items: center; cursor: pointer; padding: 16px; border-radius: 12px; transition: all 0.2s;',
          onClick: () => handleExport(type, 'csv'),
          onMouseenter: (e) => { e.currentTarget.style.backgroundColor = '#f1f5f9' },
          onMouseleave: (e) => { e.currentTarget.style.backgroundColor = 'transparent' }
        }, [
          h('div', { style: 'width: 64px; height: 64px; background: #e6f0fa; border-radius: 16px; display: flex; align-items: center; justify-content: center; margin-bottom: 8px;' }, [
            h('span', { style: 'font-size: 32px;' }, '📃')
          ]),
          h('span', { style: 'font-size: 14px; font-weight: 600; color: #1e293b;' }, 'CSV'),
          h('span', { style: 'font-size: 12px; color: #64748b; margin-top: 4px;' }, '纯文本')
        ]),
        
        // 批量导出
        h('div', {
          style: 'display: flex; flex-direction: column; align-items: center; cursor: pointer; padding: 16px; border-radius: 12px; transition: all 0.2s;',
          onClick: () => handleExport(type, 'zip'),
          onMouseenter: (e) => { e.currentTarget.style.backgroundColor = '#f1f5f9' },
          onMouseleave: (e) => { e.currentTarget.style.backgroundColor = 'transparent' }
        }, [
          h('div', { style: 'width: 64px; height: 64px; background: #f3e8ff; border-radius: 16px; display: flex; align-items: center; justify-content: center; margin-bottom: 8px;' }, [
            h('span', { style: 'font-size: 32px;' }, '📦')
          ]),
          h('span', { style: 'font-size: 14px; font-weight: 600; color: #1e293b;' }, '批量导出'),
          h('span', { style: 'font-size: 12px; color: #64748b; margin-top: 4px;' }, '.zip')
        ])
      ])
    ]),
    showCancelButton: true,
    confirmButtonText: '取消',
    showConfirmButton: false,
    closeOnClickModal: true,
    customClass: 'export-dialog',
    showClose: true
  })
}

// 导出处理主函数
const handleExport = async (type, format) => {
  ElMessageBox.close()
  ElMessage.info(`正在准备导出${getFormatName(format)}文件...`)
  
  try {
    switch (type) {
      case 'trend':
        await exportTrendChart(format)
        break
      case 'city':
        await exportCityChart(format)
        break
      case 'efficiency':
        await exportEfficiencyChart(format)
        break
      case 'map':
        await exportMap(format)
        break
      case 'warning':
        await exportWarningTable(format)
        break
    }
    ElMessage.success(`导出成功！`)
  } catch (error) {
    console.error('导出失败:', error)
    ElMessage.error('导出失败，请重试')
  }
}

// 获取格式名称
const getFormatName = (format) => {
  const map = {
    excel: 'Excel',
    png: 'PNG',
    pdf: 'PDF',
    csv: 'CSV',
    zip: 'ZIP'
  }
  return map[format] || format
}

// ========== 订单趋势图表导出 ==========
const exportTrendChart = async (format) => {
  const filename = `订单趋势分析_${dayjs().format('YYYYMMDD_HHmmss')}`
  const chartRef = trendChartRef.value
  
  switch (format) {
    case 'png':
      await exportChartToPNG(chartRef, filename)
      break
    case 'pdf':
      await exportChartToPDF(chartRef, filename, '订单趋势分析')
      break
    case 'excel':
      exportTrendToExcel(filename)
      break
    case 'csv':
      exportTrendToCSV(filename)
      break
    case 'zip':
      await exportTrendToZip(filename)
      break
  }
}

// ========== 城市分布图表导出 ==========
const exportCityChart = async (format) => {
  const filename = `城市订单分布_${dayjs().format('YYYYMMDD_HHmmss')}`
  const chartRef = cityChartRef.value
  
  switch (format) {
    case 'png':
      await exportChartToPNG(chartRef, filename)
      break
    case 'pdf':
      await exportChartToPDF(chartRef, filename, '城市订单分布')
      break
    case 'excel':
      exportCityToExcel(filename)
      break
    case 'csv':
      exportCityToCSV(filename)
      break
    case 'zip':
      await exportCityToZip(filename)
      break
  }
}

// ========== 配送效率图表导出 ==========
const exportEfficiencyChart = async (format) => {
  const filename = `配送效率分析_${dayjs().format('YYYYMMDD_HHmmss')}`
  const chartRef = efficiencyChartRef.value
  
  switch (format) {
    case 'png':
      await exportChartToPNG(chartRef, filename)
      break
    case 'pdf':
      await exportChartToPDF(chartRef, filename, '配送效率分析')
      break
    case 'excel':
      exportEfficiencyToExcel(filename)
      break
    case 'csv':
      exportEfficiencyToCSV(filename)
      break
    case 'zip':
      await exportEfficiencyToZip(filename)
      break
  }
}

// ========== 地图导出 ==========
const exportMap = async (format) => {
  const filename = `实时车辆分布_${dayjs().format('YYYYMMDD_HHmmss')}`
  const element = document.getElementById('realtime-map')
  
  switch (format) {
    case 'png':
      await exportElementToPNG(element, filename)
      break
    case 'pdf':
      await exportElementToPDF(element, filename, '实时车辆分布')
      break
    case 'zip':
      await exportMapToZip(filename)
      break
    default:
      await exportElementToPNG(element, filename)
  }
}

// ========== 预警表格导出 ==========
const exportWarningTable = async (format) => {
  const filename = `异常预警统计_${dayjs().format('YYYYMMDD_HHmmss')}`
  
  switch (format) {
    case 'excel':
      exportTableToExcel(warningTableData.value, warningColumns, filename)
      break
    case 'csv':
      exportTableToCSV(warningTableData.value, warningColumns, filename)
      break
    case 'pdf':
      await exportTableToPDF(warningTableData.value, warningColumns, filename, '异常预警统计')
      break
    case 'zip':
      await exportWarningToZip(filename)
      break
    default:
      exportTableToExcel(warningTableData.value, warningColumns, filename)
  }
}

// ========== 通用导出方法 ==========

// 1. 导出图表为PNG
const exportChartToPNG = async (chartRef, filename) => {
  if (!chartRef) throw new Error('图表实例不存在')
  
  // 获取ECharts实例
  const chartInstance = chartRef.chart
  if (!chartInstance) throw new Error('图表实例不存在')
  
  // 导出PNG
  const url = chartInstance.getDataURL({
    type: 'png',
    pixelRatio: 2,
    backgroundColor: '#fff'
  })
  
  // 下载
  const link = document.createElement('a')
  link.href = url
  link.download = `${filename}.png`
  link.click()
}

// 2. 导出DOM元素为PNG
const exportElementToPNG = async (element, filename) => {
  if (!element) throw new Error('元素不存在')
  
  const canvas = await html2canvas(element, {
    scale: 2,
    backgroundColor: '#ffffff',
    allowTaint: true,
    useCORS: true
  })
  
  const url = canvas.toDataURL('image/png')
  const link = document.createElement('a')
  link.href = url
  link.download = `${filename}.png`
  link.click()
}

// 3. 导出图表为PDF
const exportChartToPDF = async (chartRef, filename, title) => {
  if (!chartRef) throw new Error('图表实例不存在')
  
  const chartInstance = chartRef.chart
  if (!chartInstance) throw new Error('图表实例不存在')
  
  const url = chartInstance.getDataURL({
    type: 'png',
    pixelRatio: 2,
    backgroundColor: '#fff'
  })
  
  const pdf = new jsPDF({
    orientation: 'landscape',
    unit: 'mm',
    format: 'a4'
  })
  
  const img = new Image()
  img.src = url
  
  await new Promise((resolve) => {
    img.onload = () => {
      const imgWidth = 280
      const imgHeight = (img.height * imgWidth) / img.width
      
      pdf.setFontSize(16)
      pdf.text(title, 14, 15)
      
      pdf.setFontSize(10)
      pdf.text(`生成时间：${dayjs().format('YYYY-MM-DD HH:mm:ss')}`, 14, 25)
      
      pdf.addImage(img, 'PNG', 10, 30, imgWidth, imgHeight)
      pdf.save(`${filename}.pdf`)
      resolve()
    }
  })
}

// 4. 导出DOM元素为PDF
const exportElementToPDF = async (element, filename, title) => {
  if (!element) throw new Error('元素不存在')
  
  const canvas = await html2canvas(element, {
    scale: 2,
    backgroundColor: '#ffffff'
  })
  
  const imgData = canvas.toDataURL('image/png')
  const pdf = new jsPDF({
    orientation: 'landscape',
    unit: 'px',
    format: [canvas.width, canvas.height]
  })
  
  pdf.setFontSize(16)
  pdf.text(title, 20, 30)
  pdf.setFontSize(10)
  pdf.text(`生成时间：${dayjs().format('YYYY-MM-DD HH:mm:ss')}`, 20, 45)
  
  pdf.addImage(imgData, 'PNG', 10, 50, canvas.width - 20, canvas.height - 60)
  pdf.save(`${filename}.pdf`)
}

// 5. 导出表格为Excel
const exportTableToExcel = (data, columns, filename) => {
  // 格式化表头
  const headers = columns.map(col => col.label)
  
  // 格式化数据
  const rows = data.map(item => {
    return columns.map(col => {
      const keys = col.prop.split('.')
      let value = item
      keys.forEach(key => { value = value?.[key] })
      return value ?? ''
    })
  })
  
  // 合并数据
  const wsData = [headers, ...rows]
  
  // 创建工作簿
  const wb = XLSX.utils.book_new()
  const ws = XLSX.utils.aoa_to_sheet(wsData)
  
  // 设置列宽
  ws['!cols'] = columns.map(() => ({ wch: 15 }))
  
  // 导出
  XLSX.utils.book_append_sheet(wb, ws, 'Sheet1')
  XLSX.writeFile(wb, `${filename}.xlsx`)
}

// 6. 导出表格为CSV
const exportTableToCSV = (data, columns, filename) => {
  // 表头
  const headers = columns.map(col => col.label).join(',')
  
  // 数据行
  const rows = data.map(item => {
    return columns.map(col => {
      const keys = col.prop.split('.')
      let value = item
      keys.forEach(key => { value = value?.[key] })
      // 处理包含逗号的内容
      if (typeof value === 'string' && value.includes(',')) {
        return `"${value}"`
      }
      return value ?? ''
    }).join(',')
  }).join('\n')
  
  const csv = `${headers}\n${rows}`
  const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8;' })
  saveAs(blob, `${filename}.csv`)
}

// 7. 导出表格为PDF
const exportTableToPDF = async (data, columns, filename, title) => {
  const pdf = new jsPDF('landscape')
  
  pdf.setFontSize(16)
  pdf.text(title, 14, 15)
  pdf.setFontSize(10)
  pdf.text(`生成时间：${dayjs().format('YYYY-MM-DD HH:mm:ss')}`, 14, 25)
  pdf.text(`总记录数：${data.length} 条`, 14, 32)
  
  pdf.autoTable({
    startY: 40,
    head: [columns.map(col => col.label)],
    body: data.map(row => 
      columns.map(col => {
        const keys = col.prop.split('.')
        let value = row
        keys.forEach(key => { value = value?.[key] })
        return value
      })
    ),
    styles: {
      fontSize: 9,
      cellPadding: 4,
      overflow: 'linebreak',
      halign: 'center'
    },
    headStyles: {
      fillColor: [64, 158, 255],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      halign: 'center'
    },
    alternateRowStyles: {
      fillColor: [245, 247, 250]
    }
  })
  
  pdf.save(`${filename}.pdf`)
}

// ========== 趋势图表数据导出 ==========
const exportTrendToExcel = (filename) => {
  const data = []
  for (let i = 0; i < orderTrendOption.xAxis.data.length; i++) {
    data.push({
      时间: orderTrendOption.xAxis.data[i],
      订单量: orderTrendOption.series[0].data[i],
      完成量: orderTrendOption.series[1].data[i],
      异常量: orderTrendOption.series[2].data[i]
    })
  }
  
  const columns = [
    { label: '时间', prop: '时间' },
    { label: '订单量', prop: '订单量' },
    { label: '完成量', prop: '完成量' },
    { label: '异常量', prop: '异常量' }
  ]
  
  exportTableToExcel(data, columns, filename)
}

const exportTrendToCSV = (filename) => {
  const data = []
  for (let i = 0; i < orderTrendOption.xAxis.data.length; i++) {
    data.push({
      时间: orderTrendOption.xAxis.data[i],
      订单量: orderTrendOption.series[0].data[i],
      完成量: orderTrendOption.series[1].data[i],
      异常量: orderTrendOption.series[2].data[i]
    })
  }
  
  const columns = [
    { label: '时间', prop: '时间' },
    { label: '订单量', prop: '订单量' },
    { label: '完成量', prop: '完成量' },
    { label: '异常量', prop: '异常量' }
  ]
  
  exportTableToCSV(data, columns, filename)
}

const exportTrendToZip = async (filename) => {
  const zip = new JSZip()
  
  // 添加Excel
  const excelData = []
  for (let i = 0; i < orderTrendOption.xAxis.data.length; i++) {
    excelData.push({
      时间: orderTrendOption.xAxis.data[i],
      订单量: orderTrendOption.series[0].data[i],
      完成量: orderTrendOption.series[1].data[i],
      异常量: orderTrendOption.series[2].data[i]
    })
  }
  const wb = XLSX.utils.book_new()
  const ws = XLSX.utils.json_to_sheet(excelData)
  XLSX.utils.book_append_sheet(wb, ws, '订单趋势')
  const excelBuffer = XLSX.write(wb, { bookType: 'xlsx', type: 'array' })
  zip.file('订单趋势数据.xlsx', excelBuffer)
  
  // 添加PNG
  const chartInstance = trendChartRef.value?.chart
  if (chartInstance) {
    const url = chartInstance.getDataURL({ type: 'png', pixelRatio: 2 })
    const base64Data = url.split(',')[1]
    zip.file('订单趋势图表.png', base64Data, { base64: true })
  }
  
  const content = await zip.generateAsync({ type: 'blob' })
  saveAs(content, `${filename}.zip`)
}

// ========== 城市分布数据导出 ==========
const exportCityToExcel = (filename) => {
  const data = []
  for (let i = 0; i < cityDistributionOption.xAxis.data.length; i++) {
    data.push({
      城市: cityDistributionOption.xAxis.data[i],
      [cityDistributionOption.series[0].name]: cityDistributionOption.series[0].data[i]
    })
  }
  
  const columns = [
    { label: '城市', prop: '城市' },
    { label: cityDistributionOption.series[0].name, prop: cityDistributionOption.series[0].name }
  ]
  
  exportTableToExcel(data, columns, filename)
}

const exportCityToCSV = (filename) => {
  const data = []
  for (let i = 0; i < cityDistributionOption.xAxis.data.length; i++) {
    data.push({
      城市: cityDistributionOption.xAxis.data[i],
      [cityDistributionOption.series[0].name]: cityDistributionOption.series[0].data[i]
    })
  }
  
  const columns = [
    { label: '城市', prop: '城市' },
    { label: cityDistributionOption.series[0].name, prop: cityDistributionOption.series[0].name }
  ]
  
  exportTableToCSV(data, columns, filename)
}

const exportCityToZip = async (filename) => {
  const zip = new JSZip()
  
  // 添加Excel
  const excelData = []
  for (let i = 0; i < cityDistributionOption.xAxis.data.length; i++) {
    excelData.push({
      城市: cityDistributionOption.xAxis.data[i],
      [cityDistributionOption.series[0].name]: cityDistributionOption.series[0].data[i]
    })
  }
  const wb = XLSX.utils.book_new()
  const ws = XLSX.utils.json_to_sheet(excelData)
  XLSX.utils.book_append_sheet(wb, ws, '城市分布')
  const excelBuffer = XLSX.write(wb, { bookType: 'xlsx', type: 'array' })
  zip.file('城市分布数据.xlsx', excelBuffer)
  
  // 添加PNG
  const chartInstance = cityChartRef.value?.chart
  if (chartInstance) {
    const url = chartInstance.getDataURL({ type: 'png', pixelRatio: 2 })
    const base64Data = url.split(',')[1]
    zip.file('城市分布图表.png', base64Data, { base64: true })
  }
  
  const content = await zip.generateAsync({ type: 'blob' })
  saveAs(content, `${filename}.zip`)
}

// ========== 配送效率数据导出 ==========
const exportEfficiencyToExcel = (filename) => {
  const data = []
  for (let i = 0; i < efficiencyOption.xAxis.data.length; i++) {
    data.push({
      日期: efficiencyOption.xAxis.data[i],
      [efficiencyOption.yAxis.name]: efficiencyOption.series[0].data[i]
    })
  }
  
  const columns = [
    { label: '日期', prop: '日期' },
    { label: efficiencyOption.yAxis.name, prop: efficiencyOption.yAxis.name }
  ]
  
  exportTableToExcel(data, columns, filename)
}

const exportEfficiencyToCSV = (filename) => {
  const data = []
  for (let i = 0; i < efficiencyOption.xAxis.data.length; i++) {
    data.push({
      日期: efficiencyOption.xAxis.data[i],
      [efficiencyOption.yAxis.name]: efficiencyOption.series[0].data[i]
    })
  }
  
  const columns = [
    { label: '日期', prop: '日期' },
    { label: efficiencyOption.yAxis.name, prop: efficiencyOption.yAxis.name }
  ]
  
  exportTableToCSV(data, columns, filename)
}

const exportEfficiencyToZip = async (filename) => {
  const zip = new JSZip()
  
  // 添加Excel
  const excelData = []
  for (let i = 0; i < efficiencyOption.xAxis.data.length; i++) {
    excelData.push({
      日期: efficiencyOption.xAxis.data[i],
      [efficiencyOption.yAxis.name]: efficiencyOption.series[0].data[i]
    })
  }
  const wb = XLSX.utils.book_new()
  const ws = XLSX.utils.json_to_sheet(excelData)
  XLSX.utils.book_append_sheet(wb, ws, '配送效率')
  const excelBuffer = XLSX.write(wb, { bookType: 'xlsx', type: 'array' })
  zip.file('配送效率数据.xlsx', excelBuffer)
  
  // 添加PNG
  const chartInstance = efficiencyChartRef.value?.chart
  if (chartInstance) {
    const url = chartInstance.getDataURL({ type: 'png', pixelRatio: 2 })
    const base64Data = url.split(',')[1]
    zip.file('配送效率图表.png', base64Data, { base64: true })
  }
  
  const content = await zip.generateAsync({ type: 'blob' })
  saveAs(content, `${filename}.zip`)
}

// ========== 地图导出 ==========
const exportMapToZip = async (filename) => {
  const zip = new JSZip()
  
  // 添加地图截图
  const mapElement = document.getElementById('realtime-map')
  if (mapElement) {
    const canvas = await html2canvas(mapElement, { scale: 2 })
    const base64Data = canvas.toDataURL('image/png').split(',')[1]
    zip.file('实时地图.png', base64Data, { base64: true })
  }
  
  // 添加地图参数
  zip.file('地图参数.json', JSON.stringify({
    city: mapParams.city,
    vehicleType: mapParams.vehicleType,
    exportTime: dayjs().format('YYYY-MM-DD HH:mm:ss')
  }, null, 2))
  
  const content = await zip.generateAsync({ type: 'blob' })
  saveAs(content, `${filename}.zip`)
}

// ========== 预警表格批量导出 ==========
const exportWarningToZip = async (filename) => {
  const zip = new JSZip()
  
  // 添加Excel
  const wb = XLSX.utils.book_new()
  const ws = XLSX.utils.json_to_sheet(warningTableData.value)
  XLSX.utils.book_append_sheet(wb, ws, '异常预警')
  const excelBuffer = XLSX.write(wb, { bookType: 'xlsx', type: 'array' })
  zip.file('异常预警数据.xlsx', excelBuffer)
  
  // 添加CSV
  const columns = warningColumns
  const headers = columns.map(col => col.label).join(',')
  const rows = warningTableData.value.map(item => {
    return columns.map(col => {
      const keys = col.prop.split('.')
      let value = item
      keys.forEach(key => { value = value?.[key] })
      if (typeof value === 'string' && value.includes(',')) {
        return `"${value}"`
      }
      return value ?? ''
    }).join(',')
  }).join('\n')
  const csv = `${headers}\n${rows}`
  zip.file('异常预警数据.csv', '\ufeff' + csv)
  
  // 添加PDF
  const pdf = new jsPDF('landscape')
  pdf.setFontSize(16)
  pdf.text('异常预警统计', 14, 15)
  pdf.setFontSize(10)
  pdf.text(`生成时间：${dayjs().format('YYYY-MM-DD HH:mm:ss')}`, 14, 25)
  pdf.autoTable({
    startY: 35,
    head: [columns.map(col => col.label)],
    body: warningTableData.value.map(row => 
      columns.map(col => {
        const keys = col.prop.split('.')
        let value = row
        keys.forEach(key => { value = value?.[key] })
        return value
      })
    )
  })
  const pdfBuffer = pdf.output('arraybuffer')
  zip.file('异常预警统计.pdf', pdfBuffer)
  
  // 添加筛选条件
  zip.file('导出条件.json', JSON.stringify({
    type: warningParams.type,
    status: warningParams.status,
    dateRange: warningParams.dateRange ? {
      start: dayjs(warningParams.dateRange[0]).format('YYYY-MM-DD'),
      end: dayjs(warningParams.dateRange[1]).format('YYYY-MM-DD')
    } : null,
    exportTime: dayjs().format('YYYY-MM-DD HH:mm:ss')
  }, null, 2))
  
  const content = await zip.generateAsync({ type: 'blob' })
  saveAs(content, `${filename}.zip`)
}

// 预警表格列定义
const warningColumns = [
  { label: '时间', prop: 'time' },
  { label: '类型', prop: 'type' },
  { label: '车辆', prop: 'vehicle' },
  { label: '位置', prop: 'location' },
  { label: '描述', prop: 'description' },
  { label: '状态', prop: 'status' }
]

// ==================== 分页处理 ====================
const handlePageSizeChange = (size) => {
  warningParams.pageSize = size
  warningParams.page = 1
  fetchWarningData()
}

const handlePageChange = (page) => {
  warningParams.page = page
  fetchWarningData()
}

// ==================== 其他方法 ====================
const getWarningType = (type) => {
  const typeMap = {
    '超时预警': 'warning',
    '车辆异常': 'danger',
    '货物异常': 'info'
  }
  return typeMap[type] || ''
}

const handleWarning = async (row) => {
  console.log('处理预警:', row)
  
  if (row.status === '未处理') {
    row.status = '处理中'
  } else if (row.status === '处理中') {
    row.status = '已处理'
  }
  
  await fetchWarningData()
  ElMessage.success('状态已更新')
}

// 路由跳转
const goToOrderCreate = () => router.push('/order/create')
const goToDispatch = () => router.push('/dispatch')
const goToMap = () => router.push('/map')
const goToReport = () => router.push('/report')
const goToProfile = () => router.push('/profile')
const goToSettings = () => router.push('/settings')
const goToDataScreen = () => router.push('/data-screen')

// 地图相关
const refreshMap = () => {
  console.log('刷新地图, 参数:', mapParams)
  const mapContainer = document.getElementById('realtime-map')
  if (mapContainer) {
    mapContainer.innerHTML = ''
    initRealMap()
  }
}

const fullscreenMap = () => {
  const mapContainer = document.getElementById('realtime-map')
  if (mapContainer?.requestFullscreen) mapContainer.requestFullscreen()
}

const initRealMap = async () => {
  const amapKey = import.meta.env.VITE_AMAP_KEY
  const mapContainer = document.getElementById('realtime-map')
  
  if (mapContainer && amapKey) {
    try {
      const AMap = await AMapLoader.load({
        key: amapKey,
        version: import.meta.env.VITE_AMAP_VERSION || '2.0',
        plugins: ['AMap.ToolBar', 'AMap.Scale']
      })
      
      new AMap.Map('realtime-map', { 
        zoom: 11, 
        center: [116.397428, 39.90923] 
      })
      
      console.log('✅ 地图加载成功')
    } catch (error) {
      console.error('❌ 地图加载失败:', error)
    }
  } else {
    mapContainer.innerHTML = `
      <div style="
        height: 260px;
        background: linear-gradient(145deg, #4f46e5, #7c3aed);
        display: flex;
        align-items: center;
        justify-content: center;
        color: white;
        border-radius: 12px;
      ">
        <div style="text-align: center;">
          <div style="font-size: 48px;">🗺️</div>
          <h3 style="margin: 12px 0; font-weight: 600;">实时车辆分布</h3>
          <p style="opacity: 0.9; font-size: 14px;">${amapKey ? '正在加载地图...' : '请在 .env 中配置高德地图 Key'}</p>
        </div>
      </div>
    `
  }
}

// ==================== 初始化 ====================
onMounted(async () => {
  await fetchStatsData()
  await fetchTrendData()
  await fetchCityData()
  await fetchEfficiencyData()
  await fetchWarningData()
  initRealMap()
})

watch(() => trendParams.type, fetchTrendData)
watch(() => cityParams.metric, fetchCityData)
watch(() => efficiencyParams.metric, fetchEfficiencyData)
</script>

<style lang="scss" scoped>
.dashboard-container {
  min-height: 100vh;
  background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.dashboard-header {
  display: grid;
  grid-template-columns: 1fr 0.7fr;
  gap: 16px;
}

.stats-card {
  border-radius: 16px;
  border: none;
  background: white;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.04);
  padding: 12px;
  
  :deep(.el-card__body) {
    padding: 0;
  }
  
  .stats-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 8px;
    align-items: center;
    
    .stat-item {
      background: white;
      border-radius: 12px;
      padding: 8px 10px;
      display: flex;
      align-items: center;
      gap: 10px;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.02);
      transition: all 0.2s ease;
      border: 1px solid rgba(0, 0, 0, 0.02);
      
      &:hover {
        transform: translateY(-2px);
        box-shadow: 0 8px 16px rgba(0, 0, 0, 0.06);
      }
      
      .stat-icon {
        width: 44px;
        height: 44px;
        border-radius: 12px;
        display: flex;
        align-items: center;
        justify-content: center;
        
        .el-icon { 
          font-size: 26px; 
          color: white; 
        }
      }
      
      .stat-content {
        flex: 1;
        
        .stat-number {
          font-size: 18px;
          font-weight: 700;
          color: #0f172a;
          margin-bottom: 2px;
          line-height: 1.2;
          letter-spacing: 0.5px;
        }
        
        .stat-label {
          font-size: 11px;
          color: #475569;
          font-weight: 600;
          letter-spacing: 0.3px;
        }
      }
      
      .stat-trend {
        display: flex;
        align-items: center;
        gap: 4px;
        padding: 4px 8px;
        border-radius: 20px;
        background: #f1f5f9;
        
        .trend-up, .trend-down { 
          font-weight: 700; 
          font-size: 11px; 
        }
        .trend-up { color: #10b981; }
        .trend-down { color: #ef4444; }
        .el-icon { font-size: 12px; }
      }
      
      &.top { grid-column: 2; grid-row: 1; }
      &.left { grid-column: 1; grid-row: 2; margin-right: 4px; }
      &.center {
        grid-column: 2; grid-row: 2;
        justify-content: center;
        background: linear-gradient(145deg, #4f46e5, #7c3aed);
        border: none;
        padding: 6px;
        
        .center-logo {
          width: 54px; 
          height: 54px;
          display: flex; 
          align-items: center; 
          justify-content: center;
          background: rgba(255, 255, 255, 0.15);
          border-radius: 27px;
          backdrop-filter: blur(8px);
          
          .logo-icon { 
            font-size: 32px; 
            color: white; 
          }
        }
      }
      &.right { grid-column: 3; grid-row: 2; margin-left: 4px; }
      &.bottom { grid-column: 2; grid-row: 3; }
    }
  }
}

.quick-actions-card {
  border-radius: 16px;
  border: none;
  background: white;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.04);
  
  :deep(.el-card__header) {
    padding: 12px 16px;
    border-bottom: 1px solid #f1f5f9;
    
    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      
      h3 {
        margin: 0;
        color: #0f172a;
        font-size: 15px;
        font-weight: 700;
        letter-spacing: 0.5px;
      }
      
      .header-tip {
        font-size: 11px;
        color: #64748b;
        font-weight: 500;
      }
    }
  }
  
  :deep(.el-card__body) {
    padding: 12px;
  }
  
  .quick-actions-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 12px;
    
    .action-item {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 8px;
      padding: 12px 6px;
      border-radius: 12px;
      cursor: pointer;
      transition: all 0.2s ease;
      
      &:hover {
        background: #f8fafc;
        transform: translateY(-2px);
        
        .action-icon { 
          transform: scale(1.1);
          background: rgba(64, 158, 255, 0.18) !important;
        }
      }
      
      .action-icon {
        width: 52px;
        height: 52px;
        border-radius: 16px;
        display: flex;
        align-items: center;
        justify-content: center;
        transition: all 0.2s ease;
        
        .el-icon { 
          font-size: 28px; 
        }
      }
      
      .action-label {
        font-size: 12px;
        color: #1e293b;
        font-weight: 600;
        letter-spacing: 0.5px;
      }
    }
  }
}

.dashboard-content {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.chart-row {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px;
}

.chart-card {
  border-radius: 16px;
  border: none;
  background: white;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.04);
  
  :deep(.el-card__header) {
    padding: 12px 16px;
    border-bottom: 1px solid #f1f5f9;
    
    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 12px;
      
      h3 {
        margin: 0;
        color: #0f172a;
        font-size: 15px;
        font-weight: 700;
        letter-spacing: 0.5px;
      }
      
      .filter-controls {
        display: flex;
        gap: 8px;
        align-items: center;
        flex-wrap: wrap;
      }
    }
  }
  
  :deep(.el-card__body) {
    padding: 0 0 12px 0;
  }
  
  .chart-container { 
    padding: 0 16px 12px; 
  }
  
  .map-controls { 
    display: flex; 
    gap: 8px; 
    align-items: center;
    flex-wrap: wrap;
    
    :deep(.el-button) {
      padding: 6px 12px;
      font-size: 12px;
      font-weight: 500;
    }
  }
}

.warning-card {
  border-radius: 16px;
  border: none;
  background: white;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.04);
  
  :deep(.el-card__header) {
    padding: 12px 16px;
    border-bottom: 1px solid #f1f5f9;
    
    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 12px;
      
      h3 {
        margin: 0;
        color: #0f172a;
        font-size: 15px;
        font-weight: 700;
        letter-spacing: 0.5px;
      }
      
      .filter-controls {
        display: flex;
        gap: 8px;
        align-items: center;
        flex-wrap: wrap;
      }
    }
  }
  
  :deep(.el-card__body) {
    padding: 0 0 12px 0;
  }
  
  .table-container { 
    padding: 0 16px; 
  }
  
  .pagination-container {
    display: flex;
    justify-content: flex-end;
    margin-top: 16px;
    padding-bottom: 8px;
  }
}

:deep(.el-table) {
  --el-table-border-color: transparent;
  --el-table-header-bg-color: #f8fafc;
  font-size: 12px;
  
  th {
    background-color: #f8fafc !important;
    color: #0f172a;
    font-weight: 700;
    font-size: 12px;
    padding: 10px 6px;
    letter-spacing: 0.3px;
  }
  
  td {
    padding: 10px 6px;
    color: #1e293b;
    font-size: 12px;
    font-weight: 500;
  }
  
  .el-table__row:hover { 
    background-color: #f1f5f9 !important; 
  }
  
  .el-tag {
    height: 24px;
    padding: 0 8px;
    font-size: 11px;
    line-height: 22px;
    font-weight: 600;
    border: none;
  }
  
  .el-button {
    padding: 4px 8px;
    font-size: 12px;
    font-weight: 600;
  }
}

:deep(.el-pagination) {
  padding: 8px 0;
  font-weight: 500;
  
  .el-pagination__total {
    color: #475569;
  }
  
  .el-pagination__sizes {
    .el-input__wrapper {
      box-shadow: none;
      border: 1px solid #e2e8f0;
    }
  }
}

:deep(.export-dialog) {
  .el-message-box__content {
    padding: 20px 30px;
  }
}

@media (max-width: 1400px) {
  .dashboard-header {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 1200px) {
  .chart-row { 
    grid-template-columns: 1fr; 
  }
}

@media (max-width: 768px) {
  .dashboard-container { 
    padding: 12px; 
  }
  
  .stats-card {
    .stats-grid {
      .stat-item {
        .stat-icon {
          width: 40px;
          height: 40px;
          .el-icon { font-size: 24px; }
        }
        .stat-number { font-size: 16px; }
      }
    }
  }
  
  .quick-actions-grid {
    .action-item {
      .action-icon {
        width: 48px;
        height: 48px;
        .el-icon { font-size: 26px; }
      }
      .action-label { font-size: 11px; }
    }
  }
  
  .chart-card, .warning-card {
    .card-header {
      flex-direction: column;
      align-items: flex-start !important;
      
      .filter-controls {
        width: 100%;
        justify-content: flex-start;
      }
    }
  }
}
</style>