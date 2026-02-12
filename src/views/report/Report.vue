<template>
  <div class="report-container">
    <el-card class="report-header">
      <h2>数据报表</h2>
      <p class="subtitle">订单、运营与综合统计报表，支持图表与导出</p>
    </el-card>

    <!-- 统计卡片 -->
    <el-row :gutter="20" class="stats-cards">
      <el-col :xs="24" :sm="12" :md="6" v-for="(stat, index) in statsCards" :key="index">
        <el-card class="stat-card" shadow="hover">
          <div class="stat-content">
            <div class="stat-icon" :style="{ background: stat.color }">
              <el-icon :size="28"><component :is="stat.icon" /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ stat.value }}</div>
              <div class="stat-label">{{ stat.label }}</div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 图表区域 -->
    <el-row :gutter="20" class="charts-row">
      <el-col :xs="24" :md="12">
        <el-card>
          <template #header>
            <span>订单趋势</span>
          </template>
          <div ref="trendChartRef" class="chart-box"></div>
        </el-card>
      </el-col>
      <el-col :xs="24" :md="12">
        <el-card>
          <template #header>
            <span>订单类型分布</span>
          </template>
          <div ref="typeChartRef" class="chart-box"></div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20" class="charts-row">
      <el-col :span="24">
        <el-card>
          <template #header>
            <span>订单地域分布</span>
          </template>
          <div ref="distributionChartRef" class="chart-box chart-tall"></div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 运营概览表格 -->
    <el-card class="table-card">
      <template #header>
        <div class="card-header">
          <span>运营概览（按日）</span>
          <el-date-picker
            v-model="dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            value-format="YYYY-MM-DD"
            @change="loadTableData"
          />
        </div>
      </template>
      <el-table :data="paginatedTable" v-loading="loading" stripe>
        <el-table-column prop="date" label="日期" width="120" />
        <el-table-column prop="total" label="订单数" width="100" />
        <el-table-column prop="completed" label="已完成" width="100" />
        <el-table-column prop="pending" label="待处理" width="100" />
        <el-table-column prop="delivering" label="配送中" width="100" />
        <el-table-column prop="revenue" label="收入(元)" width="120">
          <template #default="{ row }">¥{{ (row.revenue || 0).toFixed(2) }}</template>
        </el-table-column>
        <el-table-column prop="avgTime" label="平均配送(小时)" />
      </el-table>
      <div class="pagination-wrap">
        <el-pagination
          v-if="tableData.length > 0"
          v-model:current-page="page"
          v-model:page-size="pageSize"
          :page-sizes="[10, 20, 50]"
          :total="tableData.length"
          hide-on-single-page
          layout="total, sizes, prev, pager, next"
          @size-change="page = 1"
        />
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, onUnmounted, nextTick } from 'vue'
import dayjs from 'dayjs'
import { ElMessage } from 'element-plus'
import * as echarts from 'echarts'
import { TrendCharts, PieChart, DataAnalysis } from '@element-plus/icons-vue'
import { getOrderStats, getOrderTrend, getOrderTypeStats, getOrderDistribution } from '@/api/modules/order'
import { getDashboardStats, getRealtimeData } from '@/api/modules/dashboard'

const statsCards = reactive([
  { label: '总订单数', value: 0, icon: TrendCharts, color: '#409EFF' },
  { label: '今日订单', value: 0, icon: DataAnalysis, color: '#67C23A' },
  { label: '待处理', value: 0, icon: PieChart, color: '#E6A23C' },
  { label: '总收入(元)', value: '0.00', icon: TrendCharts, color: '#F56C6C' },
])

const dateRange = ref([
  dayjs().subtract(6, 'day').format('YYYY-MM-DD'),
  dayjs().format('YYYY-MM-DD'),
])
const loading = ref(false)
const tableData = ref([])
const page = ref(1)
const pageSize = ref(10)
const trendChartRef = ref(null)
const typeChartRef = ref(null)
const distributionChartRef = ref(null)

let trendChart = null
let typeChart = null
let distributionChart = null

const paginatedTable = computed(() => {
  const start = (page.value - 1) * pageSize.value
  return tableData.value.slice(start, start + pageSize.value)
})

const loadStats = async () => {
  try {
    const [orderRes, dashRes] = await Promise.all([
      getOrderStats(),
      getDashboardStats().catch(() => ({ data: {} })),
    ])
    const orderData = orderRes?.data ?? orderRes ?? {}
    const dashData = dashRes?.data ?? dashRes ?? {}
    statsCards[0].value = orderData.total ?? dashData.total ?? 0
    statsCards[1].value = orderData.today ?? dashData.today ?? 0
    statsCards[2].value = orderData.pending ?? 0
    const revenue = orderData.revenue ?? 0
    statsCards[3].value = typeof revenue === 'number' ? revenue.toFixed(2) : revenue
  } catch (e) {
    ElMessage.error('获取统计数据失败')
  }
}

const loadCharts = async () => {
  await nextTick()
  if (trendChartRef.value) {
    trendChart = echarts.init(trendChartRef.value)
    const res = await getOrderTrend()
    const d = res?.data ?? res ?? {}
    trendChart.setOption({
      tooltip: { trigger: 'axis' },
      legend: { data: ['订单量', '完成量'], bottom: 0 },
      xAxis: { type: 'category', data: d.labels || [] },
      yAxis: { type: 'value' },
      series: [
        { name: '订单量', type: 'line', data: d.datasets?.[0]?.data || [], smooth: true },
        { name: '完成量', type: 'line', data: d.datasets?.[1]?.data || [], smooth: true },
      ],
    })
  }
  if (typeChartRef.value) {
    typeChart = echarts.init(typeChartRef.value)
    const res = await getOrderTypeStats()
    const d = res?.data ?? res ?? {}
    typeChart.setOption({
      tooltip: { trigger: 'item' },
      series: [{
        type: 'pie',
        radius: '60%',
        data: (d.categories || []).map((cat, i) => ({ value: d.values?.[i] ?? 0, name: cat })),
      }],
    })
  }
  if (distributionChartRef.value) {
    distributionChart = echarts.init(distributionChartRef.value)
    const res = await getOrderDistribution()
    const d = res?.data ?? res ?? {}
    distributionChart.setOption({
      tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
      xAxis: { type: 'category', data: d.labels || [] },
      yAxis: { type: 'value' },
      series: [{ type: 'bar', data: d.datasets?.[0]?.data || [], itemStyle: { color: '#409EFF' } }],
    })
  }
}

const loadTableData = () => {
  loading.value = true
  const [startStr, endStr] = dateRange.value || []
  const start = startStr ? dayjs(startStr) : dayjs().subtract(6, 'day')
  const end = endStr ? dayjs(endStr) : dayjs()
  const days = Math.max(1, end.diff(start, 'day') + 1)
  tableData.value = Array.from({ length: days }, (_, i) => {
    const date = start.add(i, 'day')
    return {
      date: date.format('YYYY-MM-DD'),
      total: Math.floor(Math.random() * 200) + 80,
      completed: Math.floor(Math.random() * 150) + 60,
      pending: Math.floor(Math.random() * 25) + 5,
      delivering: Math.floor(Math.random() * 40) + 15,
      revenue: Math.random() * 40000 + 8000,
      avgTime: (Math.random() * 4 + 2).toFixed(1),
    }
  })
  loading.value = false
  page.value = 1
}

const onResize = () => {
  trendChart?.resize()
  typeChart?.resize()
  distributionChart?.resize()
}

onMounted(async () => {
  await loadStats()
  await loadCharts()
  loadTableData()
  window.addEventListener('resize', onResize)
})

onUnmounted(() => {
  window.removeEventListener('resize', onResize)
  trendChart?.dispose()
  typeChart?.dispose()
  distributionChart?.dispose()
})
</script>

<style lang="scss" scoped>
.report-container {
  padding: 20px;
  min-height: calc(100vh - 200px);
}
.report-header {
  margin-bottom: 20px;
  h2 { margin: 0 0 8px 0; font-size: 22px; }
  .subtitle { margin: 0; color: #909399; font-size: 14px; }
}
.stats-cards {
  margin-bottom: 20px;
  .stat-card .stat-content {
    display: flex;
    align-items: center;
    .stat-icon {
      width: 56px;
      height: 56px;
      border-radius: 8px;
      display: flex;
      align-items: center;
      justify-content: center;
      color: #fff;
      margin-right: 14px;
    }
    .stat-info {
      .stat-value { font-size: 22px; font-weight: bold; color: #303133; margin-bottom: 4px; }
      .stat-label { font-size: 13px; color: #909399; }
    }
  }
}
.charts-row { margin-bottom: 20px; }
.chart-box { height: 300px; }
.chart-tall { height: 360px; }
.table-card {
  .card-header { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 12px; }
  .pagination-wrap { margin-top: 16px; display: flex; justify-content: flex-end; }
}
</style>
