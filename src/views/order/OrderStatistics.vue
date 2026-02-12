<template>
  <div class="order-statistics-container">
    <!-- 统计卡片 -->
    <el-row :gutter="20" class="stats-cards">
      <el-col :span="6" v-for="(stat, index) in statsCards" :key="index">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon" :style="{ background: stat.color }">
              <el-icon :size="30"><component :is="stat.icon" /></el-icon>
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
      <el-col :span="12">
        <el-card>
          <template #header>
            <span>订单趋势</span>
          </template>
          <div ref="trendChartRef" style="height: 300px;"></div>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card>
          <template #header>
            <span>订单类型分布</span>
          </template>
          <div ref="typeChartRef" style="height: 300px;"></div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20" class="charts-row">
      <el-col :span="24">
        <el-card>
          <template #header>
            <span>订单地域分布</span>
          </template>
          <div ref="distributionChartRef" style="height: 400px;"></div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 数据表格 -->
    <el-card class="table-card">
      <template #header>
        <div class="card-header">
          <span>订单统计详情</span>
          <el-date-picker
            v-model="dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            @change="handleDateChange"
          />
        </div>
      </template>
      <el-table :data="orderStatsTableData" v-loading="loading">
        <el-table-column prop="date" label="日期" width="120" />
        <el-table-column prop="total" label="总订单数" width="120" />
        <el-table-column prop="completed" label="已完成" width="120" />
        <el-table-column prop="pending" label="待处理" width="120" />
        <el-table-column prop="delivering" label="配送中" width="120" />
        <el-table-column prop="revenue" label="收入(元)" width="150">
          <template #default="{ row }">¥{{ row.revenue.toFixed(2) }}</template>
        </el-table-column>
        <el-table-column prop="avgTime" label="平均配送时长(小时)" />
      </el-table>
      <Pagination
        v-if="orderStatsTotal > 0"
        :current-page="orderStatsPage"
        :page-size="orderStatsPageSize"
        :total="orderStatsTotal"
        :page-sizes="[10, 20, 50]"
        @size-change="onOrderStatsSizeChange"
        @current-change="onOrderStatsPageChange"
      />
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, nextTick } from 'vue'
import dayjs from 'dayjs'
import { ElMessage } from 'element-plus'
import Pagination from '@/components/common/Pagination.vue'
import * as echarts from 'echarts'
import { TrendCharts, PieChart, DataAnalysis } from '@element-plus/icons-vue'
import { getOrderStats, getOrderTrend, getOrderTypeStats, getOrderDistribution } from '@/api/modules/order'

const statsCards = reactive([
  { label: '总订单数', value: 0, icon: TrendCharts, color: '#409EFF' },
  { label: '今日订单', value: 0, icon: DataAnalysis, color: '#67C23A' },
  { label: '待处理', value: 0, icon: PieChart, color: '#E6A23C' },
  { label: '总收入', value: 0, icon: TrendCharts, color: '#F56C6C' },
])

const dateRange = ref([])
const loading = ref(false)
const tableData = ref([])
const orderStatsPage = ref(1)
const orderStatsPageSize = ref(10)
const orderStatsTotal = computed(() => tableData.value.length)
const orderStatsTableData = computed(() => {
  const start = (orderStatsPage.value - 1) * orderStatsPageSize.value
  return tableData.value.slice(start, start + orderStatsPageSize.value)
})
const onOrderStatsSizeChange = (size) => {
  orderStatsPageSize.value = size
  orderStatsPage.value = 1
}
const onOrderStatsPageChange = (page) => {
  orderStatsPage.value = page
}
const trendChartRef = ref(null)
const typeChartRef = ref(null)
const distributionChartRef = ref(null)

let trendChart = null
let typeChart = null
let distributionChart = null

const loadStats = async () => {
  try {
    const res = await getOrderStats()
    const data = res.data || res
    statsCards[0].value = data.total || 0
    statsCards[1].value = data.today || 0
    statsCards[2].value = data.pending || 0
    statsCards[3].value = `¥${(data.revenue || 0).toFixed(2)}`
  } catch (error) {
    ElMessage.error('获取统计数据失败')
  }
}

const loadCharts = async () => {
  await nextTick()
  
  // 订单趋势图
  if (trendChartRef.value) {
    trendChart = echarts.init(trendChartRef.value)
    const trendRes = await getOrderTrend()
    const trendData = trendRes.data || trendRes
    trendChart.setOption({
      title: { text: '订单趋势', left: 'center', textStyle: { fontSize: 14 } },
      tooltip: { trigger: 'axis' },
      legend: { data: ['订单量', '完成量'], bottom: 0 },
      xAxis: { type: 'category', data: trendData.labels || [] },
      yAxis: { type: 'value' },
      series: [
        {
          name: '订单量',
          type: 'line',
          data: trendData.datasets?.[0]?.data || [],
          smooth: true,
        },
        {
          name: '完成量',
          type: 'line',
          data: trendData.datasets?.[1]?.data || [],
          smooth: true,
        },
      ],
    })
  }

  // 订单类型分布
  if (typeChartRef.value) {
    typeChart = echarts.init(typeChartRef.value)
    const typeRes = await getOrderTypeStats()
    const typeData = typeRes.data || typeRes
    typeChart.setOption({
      title: { text: '订单类型分布', left: 'center', textStyle: { fontSize: 14 } },
      tooltip: { trigger: 'item' },
      series: [
        {
          type: 'pie',
          radius: '60%',
          data: (typeData.categories || []).map((cat, i) => ({
            value: typeData.values?.[i] || 0,
            name: cat,
          })),
          emphasis: {
            itemStyle: {
              shadowBlur: 10,
              shadowOffsetX: 0,
              shadowColor: 'rgba(0, 0, 0, 0.5)',
            },
          },
        },
      ],
    })
  }

  // 地域分布
  if (distributionChartRef.value) {
    distributionChart = echarts.init(distributionChartRef.value)
    const distRes = await getOrderDistribution()
    const distData = distRes.data || distRes
    distributionChart.setOption({
      title: { text: '订单地域分布', left: 'center', textStyle: { fontSize: 14 } },
      tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
      xAxis: { type: 'category', data: distData.labels || [] },
      yAxis: { type: 'value' },
      series: [
        {
          type: 'bar',
          data: distData.datasets?.[0]?.data || [],
          itemStyle: { color: '#409EFF' },
        },
      ],
    })
  }
}

const handleDateChange = () => {
  orderStatsPage.value = 1
  loadTableData()
}

const loadTableData = async () => {
  loading.value = true
  try {
    let startDate = dayjs()
    let endDate = dayjs()
    if (dateRange.value && dateRange.value.length === 2) {
      startDate = dayjs(dateRange.value[0]).startOf('day')
      endDate = dayjs(dateRange.value[1]).endOf('day')
    }
    const days = Math.max(1, endDate.diff(startDate, 'day') + 1)
    tableData.value = Array.from({ length: days }, (_, i) => {
      const date = startDate.add(i, 'day')
      return {
        date: date.format('YYYY-MM-DD'),
        total: Math.floor(Math.random() * 200) + 100,
        completed: Math.floor(Math.random() * 150) + 80,
        pending: Math.floor(Math.random() * 30) + 10,
        delivering: Math.floor(Math.random() * 50) + 20,
        revenue: Math.random() * 50000 + 10000,
        avgTime: (Math.random() * 5 + 2).toFixed(1),
      }
    })
  } catch (error) {
    ElMessage.error('获取表格数据失败')
  } finally {
    loading.value = false
  }
}

onMounted(async () => {
  // 默认日期范围：当天开始、明天结束
  if (!dateRange.value || dateRange.value.length === 0) {
    dateRange.value = [
      dayjs().startOf('day').toDate(),
      dayjs().add(1, 'day').endOf('day').toDate()
    ]
  }
  await loadStats()
  await loadCharts()
  await loadTableData()
  
  window.addEventListener('resize', () => {
    trendChart?.resize()
    typeChart?.resize()
    distributionChart?.resize()
  })
})
</script>

<style lang="scss" scoped>
.order-statistics-container {
  padding: 20px;
  background: white;
  border-radius: 6px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  min-height: calc(100vh - 200px);

  .stats-cards {
    margin-bottom: 20px;

    .stat-card {
      .stat-content {
        display: flex;
        align-items: center;

        .stat-icon {
          width: 60px;
          height: 60px;
          border-radius: 8px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
          margin-right: 15px;
        }

        .stat-info {
          flex: 1;

          .stat-value {
            font-size: 24px;
            font-weight: bold;
            color: #303133;
            margin-bottom: 5px;
          }

          .stat-label {
            font-size: 14px;
            color: #909399;
          }
        }
      }
    }
  }

  .charts-row {
    margin-bottom: 20px;
  }

  .table-card {
    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
  }
}
</style>
