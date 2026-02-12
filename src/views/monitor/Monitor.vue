<template>
  <div class="monitor-container">
    <el-card class="monitor-header">
      <div class="header-content">
        <div class="header-left">
          <h2><el-icon><Monitor /></el-icon> 系统监控中心</h2>
          <p class="subtitle">实时监控系统运行状态与异常信息</p>
        </div>
        <div class="header-right">
          <el-button-group>
            <el-button :type="activeTab === 'system' ? 'primary' : 'default'" @click="activeTab = 'system'">
              系统监控
            </el-button>
            <el-button :type="activeTab === 'log' ? 'primary' : 'default'" @click="activeTab = 'log'">
              日志查询
            </el-button>
            <el-button :type="activeTab === 'performance' ? 'primary' : 'default'" @click="activeTab = 'performance'">
              性能监控
            </el-button>
          </el-button-group>
        </div>
      </div>
    </el-card>
    
    <!-- 系统监控 -->
    <div v-show="activeTab === 'system'" class="system-monitor">
      <!-- 系统状态卡片 -->
      <div class="status-cards">
        <el-card class="status-card">
          <div class="status-content">
            <div class="status-icon" :class="systemStatus.cpu.status">
              <el-icon><Cpu /></el-icon>
            </div>
            <div class="status-info">
              <div class="status-value">{{ systemStatus.cpu.usage }}%</div>
              <div class="status-label">CPU使用率</div>
            </div>
            <div class="status-trend">
              <div class="trend-chart">
                <div v-for="(value, index) in cpuHistory" :key="index" 
                     class="trend-bar" :style="{ height: value + '%' }" />
              </div>
            </div>
          </div>
        </el-card>
        
        <el-card class="status-card">
          <div class="status-content">
            <div class="status-icon" :class="systemStatus.memory.status">
              <el-icon><DataLine /></el-icon>
            </div>
            <div class="status-info">
              <div class="status-value">{{ systemStatus.memory.usage }}%</div>
              <div class="status-label">内存使用率</div>
            </div>
            <div class="status-trend">
              <div class="trend-chart">
                <div v-for="(value, index) in memoryHistory" :key="index" 
                     class="trend-bar" :style="{ height: value + '%' }" />
              </div>
            </div>
          </div>
        </el-card>
        
        <el-card class="status-card">
          <div class="status-content">
            <div class="status-icon" :class="systemStatus.disk.status">
              <el-icon><Box /></el-icon>
            </div>
            <div class="status-info">
              <div class="status-value">{{ systemStatus.disk.usage }}%</div>
              <div class="status-label">磁盘使用率</div>
            </div>
            <div class="status-trend">
              <div class="trend-chart">
                <div v-for="(value, index) in diskHistory" :key="index" 
                     class="trend-bar" :style="{ height: value + '%' }" />
              </div>
            </div>
          </div>
        </el-card>
        
        <el-card class="status-card">
          <div class="status-content">
            <div class="status-icon" :class="systemStatus.network.status">
              <el-icon><Connection /></el-icon>
            </div>
            <div class="status-info">
              <div class="status-value">{{ systemStatus.network.throughput }}MB/s</div>
              <div class="status-label">网络吞吐量</div>
            </div>
            <div class="status-trend">
              <div class="trend-chart">
                <div v-for="(value, index) in networkHistory" :key="index" 
                     class="trend-bar" :style="{ height: value * 2 + '%' }" />
              </div>
            </div>
          </div>
        </el-card>
      </div>
      
      <!-- 服务状态 -->
      <el-card class="services-card">
        <template #header>
          <div class="card-header">
            <h3>服务状态监控</h3>
            <el-button type="primary" link :icon="Refresh" @click="refreshServices" />
          </div>
        </template>
        
        <div class="services-list">
          <div v-for="service in services" :key="service.name" class="service-item">
            <div class="service-info">
              <div class="service-name">
                <el-icon :class="service.status === 'running' ? 'running' : 'stopped'">
                  <service.icon />
                </el-icon>
                <span>{{ service.name }}</span>
              </div>
              <div class="service-description">{{ service.description }}</div>
            </div>
            <div class="service-status">
              <el-tag :type="getServiceStatusType(service.status)">
                {{ service.status === 'running' ? '运行中' : '已停止' }}
              </el-tag>
              <div class="service-uptime">运行时间: {{ service.uptime }}</div>
            </div>
            <div class="service-actions">
              <el-button
                v-if="service.status === 'running'"
                type="danger"
                size="small"
                @click="stopService(service)"
              >
                停止
              </el-button>
              <el-button
                v-else
                type="success"
                size="small"
                @click="startService(service)"
              >
                启动
              </el-button>
              <el-button type="primary" link size="small" @click="restartService(service)">
                重启
              </el-button>
            </div>
          </div>
        </div>
      </el-card>
      
      <!-- 实时监控图表 -->
      <div class="monitor-charts">
        <el-card class="chart-card">
          <template #header>
            <h3>系统资源趋势</h3>
          </template>
          <div class="chart-container">
            <v-chart :option="resourceChartOption" style="height: 300px;" />
          </div>
        </el-card>
        
        <el-card class="chart-card">
          <template #header>
            <h3>请求统计</h3>
          </template>
          <div class="chart-container">
            <v-chart :option="requestChartOption" style="height: 300px;" />
          </div>
        </el-card>
      </div>
    </div>
    
    <!-- 日志查询 -->
    <div v-show="activeTab === 'log'" class="log-monitor">
      <el-card class="log-search-card">
        <el-form :model="logSearchForm" inline>
          <el-form-item label="日志类型">
            <el-select v-model="logSearchForm.type" placeholder="请选择类型">
              <el-option label="系统日志" value="system" />
              <el-option label="访问日志" value="access" />
              <el-option label="错误日志" value="error" />
              <el-option label="业务日志" value="business" />
            </el-select>
          </el-form-item>
          
          <el-form-item label="日志级别">
            <el-select v-model="logSearchForm.level" placeholder="请选择级别">
              <el-option label="DEBUG" value="debug" />
              <el-option label="INFO" value="info" />
              <el-option label="WARN" value="warn" />
              <el-option label="ERROR" value="error" />
              <el-option label="FATAL" value="fatal" />
            </el-select>
          </el-form-item>
          
          <el-form-item label="时间范围">
            <el-date-picker
              v-model="logSearchForm.dateRange"
              type="datetimerange"
              range-separator="至"
              start-placeholder="开始时间"
              end-placeholder="结束时间"
              value-format="YYYY-MM-DD HH:mm:ss"
              @change="searchLogs"
            />
          </el-form-item>
          
          <el-form-item label="关键字">
            <el-input v-model="logSearchForm.keyword" placeholder="请输入关键字" />
          </el-form-item>
          
          <el-form-item>
            <el-button type="primary" :icon="Search" @click="searchLogs">查询</el-button>
            <el-button :icon="Refresh" @click="resetLogSearch">重置</el-button>
            <el-button :icon="Download" @click="exportLogs">导出</el-button>
          </el-form-item>
        </el-form>
      </el-card>
      
      <el-card class="log-list-card">
        <div class="log-list">
          <el-table :data="logTableData" style="width: 100%" height="500">
            <el-table-column prop="time" label="时间" width="180" />
            <el-table-column prop="type" label="类型" width="100">
              <template #default="{ row }">
                <el-tag size="small">{{ row.type }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="level" label="级别" width="100">
              <template #default="{ row }">
                <el-tag :type="getLogLevelType(row.level)" size="small">
                  {{ row.level }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="module" label="模块" width="120" />
            <el-table-column prop="message" label="消息" show-overflow-tooltip />
            <el-table-column prop="user" label="用户" width="100" />
            <el-table-column prop="ip" label="IP地址" width="120" />
            <el-table-column label="操作" width="100">
              <template #default="{ row }">
                <el-button type="primary" link size="small" @click="viewLogDetail(row)">
                  详情
                </el-button>
              </template>
            </el-table-column>
          </el-table>
          
          <div class="log-pagination">
            <Pagination
              :current-page="logPagination.current"
              :page-size="logPagination.size"
              :total="logPagination.total"
              :page-sizes="[10, 20, 50, 100]"
              @size-change="handleLogSizeChange"
              @current-change="handleLogPageChange"
            />
          </div>
        </div>
      </el-card>
    </div>
    
    <!-- 性能监控 -->
    <div v-show="activeTab === 'performance'" class="performance-monitor">
      <div class="performance-charts">
        <el-card class="chart-card">
          <template #header>
            <h3>API响应时间</h3>
          </template>
          <div class="chart-container" style="height: 300px;">
            <v-chart
              ref="apiResponseChartRef"
              :option="apiResponseChartOption"
              style="height: 100%; width: 100%;"
              autoresize
            />
          </div>
        </el-card>
        
        <el-card class="chart-card">
          <template #header>
            <h3>数据库性能</h3>
          </template>
          <div class="chart-container" style="height: 300px;">
            <v-chart
              ref="dbPerformanceChartRef"
              :option="dbPerformanceChartOption"
              style="height: 100%; width: 100%;"
              autoresize
            />
          </div>
        </el-card>
      </div>
      
      <el-card class="performance-stats">
        <template #header>
          <h3>性能指标统计</h3>
        </template>
        
        <div class="stats-grid">
          <div class="stat-item">
            <div class="stat-label">平均响应时间</div>
            <div class="stat-value">{{ performanceStats.avgResponseTime }}ms</div>
            <div class="stat-trend">
              <span :class="performanceStats.responseTimeTrend > 0 ? 'up' : 'down'">
                {{ Math.abs(performanceStats.responseTimeTrend) }}%
              </span>
              <el-icon v-if="performanceStats.responseTimeTrend > 0">
                <SortUp />
              </el-icon>
              <el-icon v-else>
                <SortDown />
              </el-icon>
            </div>
          </div>
          
          <div class="stat-item">
            <div class="stat-label">QPS</div>
            <div class="stat-value">{{ performanceStats.qps }}</div>
            <div class="stat-trend">
              <span :class="performanceStats.qpsTrend > 0 ? 'up' : 'down'">
                {{ Math.abs(performanceStats.qpsTrend) }}%
              </span>
              <el-icon v-if="performanceStats.qpsTrend > 0">
                <SortUp />
              </el-icon>
              <el-icon v-else>
                <SortDown />
              </el-icon>
            </div>
          </div>
          
          <div class="stat-item">
            <div class="stat-label">错误率</div>
            <div class="stat-value">{{ performanceStats.errorRate }}%</div>
            <div class="stat-trend">
              <span :class="performanceStats.errorRateTrend > 0 ? 'up' : 'down'">
                {{ Math.abs(performanceStats.errorRateTrend) }}%
              </span>
              <el-icon v-if="performanceStats.errorRateTrend > 0">
                <SortUp />
              </el-icon>
              <el-icon v-else>
                <SortDown />
              </el-icon>
            </div>
          </div>
          
          <div class="stat-item">
            <div class="stat-label">缓存命中率</div>
            <div class="stat-value">{{ performanceStats.cacheHitRate }}%</div>
            <div class="stat-trend">
              <span :class="performanceStats.cacheHitRateTrend > 0 ? 'up' : 'down'">
                {{ Math.abs(performanceStats.cacheHitRateTrend) }}%
              </span>
              <el-icon v-if="performanceStats.cacheHitRateTrend > 0">
                <SortUp />
              </el-icon>
              <el-icon v-else>
                <SortDown />
              </el-icon>
            </div>
          </div>
        </div>
      </el-card>
    </div>
    
    <!-- 日志详情弹窗 -->
    <el-dialog
      v-model="logDetailVisible"
      title="日志详情"
      width="600px"
    >
      <div v-if="currentLog" class="log-detail">
        <div class="detail-item">
          <span class="label">时间：</span>
          <span class="value">{{ currentLog.time }}</span>
        </div>
        <div class="detail-item">
          <span class="label">级别：</span>
          <el-tag :type="getLogLevelType(currentLog.level)" size="small">
            {{ currentLog.level }}
          </el-tag>
        </div>
        <div class="detail-item">
          <span class="label">模块：</span>
          <span class="value">{{ currentLog.module }}</span>
        </div>
        <div class="detail-item">
          <span class="label">用户：</span>
          <span class="value">{{ currentLog.user }}</span>
        </div>
        <div class="detail-item">
          <span class="label">IP地址：</span>
          <span class="value">{{ currentLog.ip }}</span>
        </div>
        <div class="detail-item">
          <span class="label">消息：</span>
          <div class="value message">{{ currentLog.message }}</div>
        </div>
        <div class="detail-item" v-if="currentLog.stackTrace">
          <span class="label">堆栈跟踪：</span>
          <pre class="value stack-trace">{{ currentLog.stackTrace }}</pre>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, computed, watch, nextTick, onMounted, onUnmounted } from 'vue'
import dayjs from 'dayjs'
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
import Pagination from '@/components/common/Pagination.vue'
import {
  Monitor,
  Cpu,
  DataLine,
  Box,
  Connection,
  Refresh,
  Search,
  Download,
  SortUp,
  SortDown,
  Service,
  Promotion,
  List,
  Timer,
  DataBoard
} from '@element-plus/icons-vue'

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

// 响应式数据
const activeTab = ref('system')
const apiResponseChartRef = ref(null)
const dbPerformanceChartRef = ref(null)

// 系统状态
const systemStatus = reactive({
  cpu: {
    usage: 45,
    status: 'normal',
    cores: 8,
    frequency: '3.2GHz'
  },
  memory: {
    usage: 68,
    status: 'warning',
    total: '16GB',
    used: '10.9GB'
  },
  disk: {
    usage: 72,
    status: 'warning',
    total: '1TB',
    used: '720GB'
  },
  network: {
    throughput: 125,
    status: 'normal',
    upload: '45MB/s',
    download: '80MB/s'
  }
})

// 历史数据
const cpuHistory = ref(Array(10).fill(0).map(() => Math.random() * 100))
const memoryHistory = ref(Array(10).fill(0).map(() => Math.random() * 100))
const diskHistory = ref(Array(10).fill(0).map(() => Math.random() * 100))
const networkHistory = ref(Array(10).fill(0).map(() => Math.random() * 50))

// 服务列表
const services = ref([
  {
    name: 'Web服务器',
    description: '处理HTTP请求',
    status: 'running',
    uptime: '15天3小时',
    icon: Service
  },
  {
    name: '数据库',
    description: '数据存储服务',
    status: 'running',
    uptime: '30天12小时',
    icon: DataBoard
  },
  {
    name: '缓存服务',
    description: 'Redis缓存',
    status: 'running',
    uptime: '7天6小时',
    icon: Promotion
  },
  {
    name: '消息队列',
    description: 'RabbitMQ消息队列',
    status: 'stopped',
    uptime: '0天0小时',
    icon: List
  },
  {
    name: '定时任务',
    description: '调度任务执行',
    status: 'running',
    uptime: '2天8小时',
    icon: Timer
  }
])

// 日志查询
const logSearchForm = reactive({
  type: '',
  level: '',
  dateRange: [],
  keyword: ''
})

const logList = ref([])
const logPagination = reactive({
  current: 1,
  size: 10,
  total: 0
})
// 当前页的日志数据（分页切片）
const logTableData = computed(() => {
  const list = logList.value
  const start = (logPagination.current - 1) * logPagination.size
  return list.slice(start, start + logPagination.size)
})

const logDetailVisible = ref(false)
const currentLog = ref(null)

// 性能统计
const performanceStats = reactive({
  avgResponseTime: 125,
  responseTimeTrend: -12.5,
  qps: 350,
  qpsTrend: 8.3,
  errorRate: 0.8,
  errorRateTrend: -20,
  cacheHitRate: 85.5,
  cacheHitRateTrend: 2.1
})

// 图表配置
const resourceChartOption = reactive({
  color: ['#5470c6', '#91cc75', '#fac858', '#ee6666'],
  tooltip: {
    trigger: 'axis',
    axisPointer: {
      type: 'cross',
      label: {
        backgroundColor: '#6a7985'
      }
    }
  },
  legend: {
    data: ['CPU', '内存', '磁盘', '网络']
  },
  grid: {
    left: '3%',
    right: '4%',
    bottom: '3%',
    containLabel: true
  },
  xAxis: {
    type: 'category',
    boundaryGap: false,
    data: ['00:00', '02:00', '04:00', '06:00', '08:00', '10:00', '12:00']
  },
  yAxis: {
    type: 'value',
    axisLabel: {
      formatter: '{value}%'
    }
  },
  series: [
    {
      name: 'CPU',
      type: 'line',
      smooth: true,
      data: [65, 70, 68, 72, 75, 80, 78]
    },
    {
      name: '内存',
      type: 'line',
      smooth: true,
      data: [60, 62, 65, 68, 70, 72, 75]
    },
    {
      name: '磁盘',
      type: 'line',
      smooth: true,
      data: [50, 52, 55, 58, 60, 62, 65]
    },
    {
      name: '网络',
      type: 'line',
      smooth: true,
      data: [40, 42, 45, 48, 50, 52, 55]
    }
  ]
})

const requestChartOption = reactive({
  color: ['#67C23A', '#E6A23C', '#F56C6C'],
  tooltip: {
    trigger: 'axis',
    axisPointer: {
      type: 'shadow'
    }
  },
  legend: {
    data: ['成功', '警告', '错误']
  },
  grid: {
    left: '3%',
    right: '4%',
    bottom: '3%',
    containLabel: true
  },
  xAxis: {
    type: 'category',
    data: ['00:00', '04:00', '08:00', '12:00', '16:00', '20:00', '24:00']
  },
  yAxis: {
    type: 'value',
    name: '请求数'
  },
  series: [
    {
      name: '成功',
      type: 'bar',
      stack: 'total',
      data: [320, 332, 301, 334, 390, 330, 320]
    },
    {
      name: '警告',
      type: 'bar',
      stack: 'total',
      data: [20, 18, 15, 12, 10, 8, 5]
    },
    {
      name: '错误',
      type: 'bar',
      stack: 'total',
      data: [5, 3, 2, 1, 1, 0, 0]
    }
  ]
})

// 性能监控 Mock 数据：API 响应时间（近 12 个时间点，单位 ms）
const apiResponseTimeData = [98, 105, 112, 118, 125, 132, 128, 122, 115, 108, 102, 99]
const apiResponseTimeLabels = ['00:00', '02:00', '04:00', '06:00', '08:00', '10:00', '12:00', '14:00', '16:00', '18:00', '20:00', '22:00']

const apiResponseChartOption = reactive({
  color: ['#409EFF'],
  tooltip: {
    trigger: 'axis',
    formatter: '{b}<br/>响应时间: {c} ms'
  },
  grid: {
    left: '3%',
    right: '4%',
    bottom: '3%',
    containLabel: true
  },
  xAxis: {
    type: 'category',
    boundaryGap: false,
    data: apiResponseTimeLabels
  },
  yAxis: {
    type: 'value',
    name: '响应时间(ms)',
    min: 0,
    max: 200
  },
  series: [
    {
      name: 'API响应时间',
      type: 'line',
      smooth: true,
      symbol: 'circle',
      symbolSize: 6,
      data: apiResponseTimeData,
      markLine: {
        silent: true,
        data: [
          { type: 'average', name: '平均值' },
          { yAxis: 150, name: '警告线', lineStyle: { type: 'dashed', color: '#E6A23C' } }
        ]
      }
    }
  ]
})

// 性能监控 Mock 数据：数据库查询时间(ms)、连接数
const dbQueryTimeData = [38, 42, 40, 45, 48, 52, 50, 47, 44, 41, 39, 43]
const dbConnectionsData = [48, 52, 55, 58, 62, 68, 65, 60, 56, 52, 50, 48]

const dbPerformanceChartOption = reactive({
  color: ['#91cc75', '#fac858'],
  tooltip: {
    trigger: 'axis'
  },
  legend: {
    data: ['查询时间(ms)', '连接数'],
    bottom: 0
  },
  grid: {
    left: '3%',
    right: '4%',
    bottom: '15%',
    containLabel: true
  },
  xAxis: {
    type: 'category',
    data: apiResponseTimeLabels
  },
  yAxis: [
    {
      type: 'value',
      name: '查询时间(ms)',
      position: 'left',
      min: 0
    },
    {
      type: 'value',
      name: '连接数',
      position: 'right',
      min: 0
    }
  ],
  series: [
    {
      name: '查询时间(ms)',
      type: 'line',
      yAxisIndex: 0,
      smooth: true,
      symbol: 'circle',
      symbolSize: 6,
      data: dbQueryTimeData
    },
    {
      name: '连接数',
      type: 'line',
      yAxisIndex: 1,
      smooth: true,
      symbol: 'circle',
      symbolSize: 6,
      data: dbConnectionsData
    }
  ]
})

// 切换至「性能监控」时触发表格 resize，解决 v-show 隐藏时图表不绘制的问题
watch(activeTab, (tab) => {
  if (tab === 'performance') {
    nextTick(() => {
      try {
        apiResponseChartRef.value?.getEchartsInstance()?.resize()
        dbPerformanceChartRef.value?.getEchartsInstance()?.resize()
      } catch (_) {}
    })
  }
})

// 获取服务状态类型
const getServiceStatusType = (status) => {
  return status === 'running' ? 'success' : 'danger'
}

// 获取日志级别类型
const getLogLevelType = (level) => {
  const typeMap = {
    debug: 'info',
    info: '',
    warn: 'warning',
    error: 'danger',
    fatal: 'danger'
  }
  return typeMap[level] || ''
}

// 刷新服务状态
const refreshServices = () => {
  // 模拟刷新
  ElMessage.success('服务状态已刷新')
}

// 启动服务
const startService = (service) => {
  service.status = 'running'
  service.uptime = '刚刚启动'
  ElMessage.success(`服务 ${service.name} 已启动`)
}

// 停止服务
const stopService = (service) => {
  service.status = 'stopped'
  service.uptime = '0天0小时'
  ElMessage.warning(`服务 ${service.name} 已停止`)
}

// 重启服务
const restartService = (service) => {
  ElMessage.info(`服务 ${service.name} 正在重启...`)
  setTimeout(() => {
    service.status = 'running'
    service.uptime = '刚刚重启'
    ElMessage.success(`服务 ${service.name} 重启成功`)
  }, 1000)
}

// 搜索日志
const searchLogs = () => {
  // 模拟日志数据
  logList.value = [
    {
      id: 1,
      time: '2024-01-15 10:30:25',
      type: 'system',
      level: 'info',
      module: 'AuthModule',
      message: '用户admin登录成功',
      user: 'admin',
      ip: '192.168.1.100'
    },
    {
      id: 2,
      time: '2024-01-15 11:15:42',
      type: 'business',
      level: 'warn',
      module: 'OrderModule',
      message: '订单状态更新延迟',
      user: 'system',
      ip: '127.0.0.1'
    },
    {
      id: 3,
      time: '2024-01-15 12:20:15',
      type: 'error',
      level: 'error',
      module: 'Database',
      message: '数据库连接超时',
      user: 'system',
      ip: '127.0.0.1',
      stackTrace: 'Connection timeout at Database.connect()...'
    }
  ]
  
  logPagination.total = logList.value.length
}

// 重置日志搜索
const resetLogSearch = () => {
  Object.keys(logSearchForm).forEach(key => {
    if (key === 'dateRange') {
      logSearchForm[key] = []
    } else {
      logSearchForm[key] = ''
    }
  })
}

// 导出日志
const exportLogs = () => {
  ElMessage.success('日志导出任务已开始')
}

// 查看日志详情
const viewLogDetail = (log) => {
  currentLog.value = log
  logDetailVisible.value = true
}

// 处理日志分页
const handleLogSizeChange = (size) => {
  logPagination.size = size
  searchLogs()
}

const handleLogPageChange = (page) => {
  logPagination.current = page
  searchLogs()
}

// 模拟实时数据更新
let updateInterval = null

onMounted(() => {
  // 默认日期范围：当天开始、明天结束
  if (!logSearchForm.dateRange || logSearchForm.dateRange.length === 0) {
    logSearchForm.dateRange = [
      dayjs().startOf('day').toDate(),
      dayjs().add(1, 'day').endOf('day').toDate()
    ]
  }
  // 初始化日志数据
  searchLogs()
  
  // 开始实时更新
  updateInterval = setInterval(() => {
    // 更新系统状态
    systemStatus.cpu.usage = Math.min(100, Math.max(0, systemStatus.cpu.usage + (Math.random() - 0.5) * 10))
    systemStatus.memory.usage = Math.min(100, Math.max(0, systemStatus.memory.usage + (Math.random() - 0.5) * 5))
    systemStatus.disk.usage = Math.min(100, Math.max(0, systemStatus.disk.usage + (Math.random() - 0.5) * 2))
    systemStatus.network.throughput = Math.max(0, systemStatus.network.throughput + (Math.random() - 0.5) * 20)
    
    // 更新历史数据
    cpuHistory.value.push(systemStatus.cpu.usage)
    memoryHistory.value.push(systemStatus.memory.usage)
    diskHistory.value.push(systemStatus.disk.usage)
    networkHistory.value.push(systemStatus.network.throughput / 2)
    
    if (cpuHistory.value.length > 10) {
      cpuHistory.value.shift()
      memoryHistory.value.shift()
      diskHistory.value.shift()
      networkHistory.value.shift()
    }
  }, 5000)
})

onUnmounted(() => {
  if (updateInterval) {
    clearInterval(updateInterval)
  }
})
</script>

<style lang="scss" scoped>
.monitor-container {
  padding: 20px;
  background: #f5f7fa;
  min-height: 100%;
}

.monitor-header {
  margin-bottom: 20px;
  
  .header-content {
    display: flex;
    justify-content: space-between;
    align-items: center;
    
    .header-left {
      h2 {
        margin: 0;
        color: #1a237e;
        font-size: 24px;
        display: flex;
        align-items: center;
        gap: 10px;
      }
      
      .subtitle {
        margin: 5px 0 0;
        color: #666;
        font-size: 14px;
      }
    }
  }
}

.system-monitor,
.log-monitor,
.performance-monitor {
  animation: fadeIn 0.3s;
}

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

// 状态卡片
.status-cards {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 20px;
  margin-bottom: 20px;
  
  @media (max-width: 1200px) {
    grid-template-columns: repeat(2, 1fr);
  }
  
  @media (max-width: 768px) {
    grid-template-columns: 1fr;
  }
}

.status-card {
  .status-content {
    display: flex;
    align-items: center;
    
    .status-icon {
      width: 60px;
      height: 60px;
      border-radius: 8px;
      display: flex;
      align-items: center;
      justify-content: center;
      margin-right: 15px;
      
      &.normal {
        background: #67c23a20;
        color: #67c23a;
      }
      
      &.warning {
        background: #e6a23c20;
        color: #e6a23c;
      }
      
      &.danger {
        background: #f56c6c20;
        color: #f56c6c;
      }
      
      .el-icon {
        font-size: 30px;
      }
    }
    
    .status-info {
      flex: 1;
      
      .status-value {
        font-size: 28px;
        font-weight: bold;
        color: #303133;
        margin-bottom: 5px;
      }
      
      .status-label {
        font-size: 14px;
        color: #909399;
      }
    }
    
    .status-trend {
      .trend-chart {
        display: flex;
        align-items: flex-end;
        height: 40px;
        gap: 2px;
        
        .trend-bar {
          width: 4px;
          background: #409eff;
          border-radius: 2px;
          min-height: 1px;
        }
      }
    }
  }
}

// 服务列表
.services-card {
  margin-bottom: 20px;
  
  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  
  .services-list {
    .service-item {
      display: flex;
      align-items: center;
      padding: 15px 0;
      border-bottom: 1px solid #ebeef5;
      
      &:last-child {
        border-bottom: none;
      }
      
      .service-info {
        flex: 1;
        
        .service-name {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-bottom: 5px;
          
          .el-icon {
            font-size: 20px;
            
            &.running {
              color: #67c23a;
            }
            
            &.stopped {
              color: #f56c6c;
            }
          }
          
          span {
            font-weight: bold;
            color: #303133;
          }
        }
        
        .service-description {
          font-size: 12px;
          color: #909399;
        }
      }
      
      .service-status {
        margin-right: 20px;
        text-align: center;
        
        .service-uptime {
          font-size: 12px;
          color: #909399;
          margin-top: 5px;
        }
      }
      
      .service-actions {
        display: flex;
        gap: 10px;
      }
    }
  }
}

// 图表容器
.monitor-charts,
.performance-charts {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 20px;
  margin-bottom: 20px;
  
  @media (max-width: 1200px) {
    grid-template-columns: 1fr;
  }
  
  .chart-card {
    .chart-container {
      height: 300px;
    }
  }
}

// 日志搜索
.log-search-card {
  margin-bottom: 20px;
}

// 日志列表
.log-list-card {
  .log-pagination {
    display: flex;
    justify-content: flex-end;
    margin-top: 20px;
    padding-top: 20px;
    border-top: 1px solid #ebeef5;
  }
}

// 性能统计
.performance-stats {
  .stats-grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 20px;
    
    @media (max-width: 1200px) {
      grid-template-columns: repeat(2, 1fr);
    }
    
    @media (max-width: 768px) {
      grid-template-columns: 1fr;
    }
    
    .stat-item {
      text-align: center;
      padding: 20px;
      background: #f8f9fa;
      border-radius: 8px;
      
      .stat-label {
        font-size: 14px;
        color: #909399;
        margin-bottom: 10px;
      }
      
      .stat-value {
        font-size: 28px;
        font-weight: bold;
        color: #303133;
        margin-bottom: 10px;
      }
      
      .stat-trend {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 5px;
        font-size: 14px;
        
        .up {
          color: #67c23a;
        }
        
        .down {
          color: #f56c6c;
        }
      }
    }
  }
}

// 日志详情
.log-detail {
  .detail-item {
    display: flex;
    margin-bottom: 15px;
    
    &:last-child {
      margin-bottom: 0;
    }
    
    .label {
      flex: 0 0 80px;
      color: #909399;
      font-weight: bold;
    }
    
    .value {
      flex: 1;
      color: #303133;
      
      &.message {
        background: #f5f7fa;
        padding: 10px;
        border-radius: 4px;
      }
      
      &.stack-trace {
        background: #f5f7fa;
        padding: 10px;
        border-radius: 4px;
        font-size: 12px;
        white-space: pre-wrap;
        word-break: break-all;
        max-height: 200px;
        overflow-y: auto;
      }
    }
  }
}
</style>