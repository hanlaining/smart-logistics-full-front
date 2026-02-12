<template>
  <div class="order-container">
    <el-card class="search-card">
      <el-form :model="searchForm" inline>
        <el-form-item label="订单号">
          <el-input v-model="searchForm.orderNo" placeholder="请输入订单号" clearable />
        </el-form-item>
        
        <el-form-item label="客户名称">
          <el-input v-model="searchForm.customerName" placeholder="请输入客户名称" clearable />
        </el-form-item>
        
        <el-form-item label="订单状态">
          <el-select v-model="searchForm.status" placeholder="请选择状态" clearable style="width: 140px" @change="handleSearch">
            <el-option label="待处理" value="pending" />
            <el-option label="已接单" value="accepted" />
            <el-option label="配送中" value="delivering" />
            <el-option label="已完成" value="completed" />
            <el-option label="已取消" value="cancelled" />
          </el-select>
        </el-form-item>
        
        <el-form-item label="创建时间">
          <el-date-picker
            v-model="searchForm.dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            value-format="YYYY-MM-DD"
            @change="onDateRangeChange"
          />
        </el-form-item>
        
        <el-form-item>
          <el-button type="primary" :icon="Search" @click="handleSearch">搜索</el-button>
          <el-button :icon="Refresh" @click="resetSearch">重置</el-button>
          <el-button type="success" :icon="Plus" @click="handleCreate">新建订单</el-button>
        </el-form-item>
      </el-form>
    </el-card>
    
    <el-card class="table-card">
      <div class="table-header">
        <div class="table-title">订单列表</div>
        <div class="table-actions">
          <el-dropdown trigger="click" @command="(cmd) => handleExport(cmd)">
            <el-button :icon="Download">
              导出<el-icon class="el-icon--right"><arrow-down /></el-icon>
            </el-button>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item command="batch-excel">批量导出 Excel</el-dropdown-item>
                <el-dropdown-item command="batch-pdf">批量导出 PDF</el-dropdown-item>
                <el-dropdown-item command="batch-image">批量导出 图片</el-dropdown-item>
                <el-dropdown-item divided command="all-excel">全部导出 Excel</el-dropdown-item>
                <el-dropdown-item command="all-pdf">全部导出 PDF</el-dropdown-item>
                <el-dropdown-item command="all-image">全部导出 图片</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
          <el-button :icon="Printer" @click="printData">打印</el-button>
          <el-tooltip content="刷新数据">
            <el-button :icon="RefreshRight" circle @click="refreshData" />
          </el-tooltip>
        </div>
      </div>
      
      <div ref="orderTableRef" class="order-table-wrap">
      <el-table
        :data="tableData"
        style="width: 100%"
        v-loading="loading"
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column prop="orderNo" label="订单号" width="180" />
        <el-table-column prop="customerName" label="客户名称" width="150" />
        <el-table-column prop="customerPhone" label="联系方式" width="130" />
        <el-table-column prop="address" label="配送地址" min-width="200" show-overflow-tooltip />
        <el-table-column prop="goods" label="货物信息" width="120">
          <template #default="{ row }">
            <el-popover placement="right" :width="200" trigger="hover">
              <template #reference>
                <el-button type="text">{{ row.goods }}</el-button>
              </template>
              <div class="goods-detail">
                <p>类型：{{ row.goodsType }}</p>
                <p>重量：{{ row.weight }}kg</p>
                <p>体积：{{ row.volume }}m³</p>
              </div>
            </el-popover>
          </template>
        </el-table-column>
        <el-table-column prop="amount" label="金额" width="100" align="right">
          <template #default="{ row }">¥{{ row.amount }}</template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)">
              {{ getStatusText(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="创建时间" width="180" />
        <el-table-column prop="estimateTime" label="预计送达" width="180" />
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" size="small" :icon="View" @click="handleView(row)">
              查看
            </el-button>
            <el-button type="warning" size="small" :icon="Edit" @click="handleEdit(row)">
              编辑
            </el-button>
            <el-popconfirm
              title="确定要删除此订单吗？"
              @confirm="handleDelete(row)"
            >
              <template #reference>
                <el-button type="danger" size="small" :icon="Delete">删除</el-button>
              </template>
            </el-popconfirm>
          </template>
        </el-table-column>
      </el-table>
      </div>
      
      <div class="table-footer">
        <div class="batch-actions">
          <el-button
            :disabled="selectedRows.length === 0"
            @click="handleBatchDelete"
          >
            批量删除
          </el-button>
          <el-button
            type="success"
            :disabled="selectedRows.length === 0"
            @click="handleBatchDispatch"
          >
            批量调度
          </el-button>
        </div>
        
        <Pagination
          :current-page="pagination.current"
          :page-size="pagination.size"
          :total="pagination.total"
          :page-sizes="[10, 20, 50, 100]"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </el-card>
    
    <!-- 订单详情弹窗 -->
    <order-detail-dialog
      v-model="detailVisible"
      :order-id="currentOrderId"
      :order="currentOrderDetail"
      @refresh="fetchData"
    />
    
    <!-- 订单表单弹窗 -->
    <order-form-dialog
      v-model="formVisible"
      :order-data="currentOrder"
      @success="handleFormSuccess"
    />
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, defineAsyncComponent } from 'vue'
import { useRoute } from 'vue-router'
import dayjs from 'dayjs'
import { ElMessage } from 'element-plus'
import {
  Search,
  Refresh,
  Plus,
  Download,
  Printer,
  RefreshRight,
  View,
  Edit,
  Delete,
  ArrowDown
} from '@element-plus/icons-vue'
import { exportToExcel, exportToPdf, exportToImage } from '@/utils/export'
import Pagination from '@/components/common/Pagination.vue'

// 订单详情与新建/编辑订单弹窗（弹窗形式，不占用列表下方）
const OrderDetailDialog = defineAsyncComponent(() => import('./OrderDetail.vue'))
const OrderFormDialog = defineAsyncComponent(() => import('./OrderFormDialog.vue'))

const route = useRoute()
// 搜索表单
const searchForm = reactive({
  orderNo: '',
  customerName: '',
  status: '',
  dateRange: []
})

// 表格数据
const tableData = ref([])
const loading = ref(false)
const selectedRows = ref([])
const orderTableRef = ref(null)

// 分页配置
const pagination = reactive({
  current: 1,
  size: 10,
  total: 0
})

// 弹窗控制
const detailVisible = ref(false)
const formVisible = ref(false)
const currentOrderId = ref('')
const currentOrderDetail = ref(null)
const currentOrder = ref({})

// 状态映射
const statusMap = {
  pending: { text: '待处理', type: 'info' },
  accepted: { text: '已接单', type: 'primary' },
  delivering: { text: '配送中', type: 'warning' },
  completed: { text: '已完成', type: 'success' },
  cancelled: { text: '已取消', type: 'danger' }
}

// 获取状态文本
const getStatusText = (status) => {
  return statusMap[status]?.text || status
}

// 获取状态类型
const getStatusType = (status) => {
  return statusMap[status]?.type || 'info'
}

// 模拟订单数据（测试用，可批量删除）
const orderColumnsExport = [
  { prop: 'orderNo', label: '订单号' },
  { prop: 'customerName', label: '客户名称' },
  { prop: 'customerPhone', label: '联系方式' },
  { prop: 'address', label: '配送地址' },
  { prop: 'goods', label: '货物信息' },
  { prop: 'amount', label: '金额' },
  { prop: 'status', label: '状态' },
  { prop: 'createTime', label: '创建时间' },
  { prop: 'estimateTime', label: '预计送达' },
]
const mockData = ref([
  { id: '1', orderNo: 'ORD202401150001', customerName: '张三', customerPhone: '13800138000', address: '北京市海淀区中关村大街1号', goods: '电子产品', goodsType: '电子产品', weight: 5.2, volume: 0.3, amount: 1200.50, status: 'pending', createTime: '2024-01-15 09:30:25', estimateTime: '2024-01-15 18:00:00' },
  { id: '2', orderNo: 'ORD202401150002', customerName: '李四', customerPhone: '13900139000', address: '上海市浦东新区陆家嘴环路123号', goods: '服装', goodsType: '纺织品', weight: 3.5, volume: 0.2, amount: 850.00, status: 'accepted', createTime: '2024-01-15 10:15:42', estimateTime: '2024-01-15 17:30:00' },
  { id: '3', orderNo: 'ORD202401150003', customerName: '王五', customerPhone: '13600136000', address: '广州市天河区珠江新城', goods: '食品', goodsType: '生鲜食品', weight: 8.0, volume: 0.5, amount: 450.80, status: 'delivering', createTime: '2024-01-15 11:20:15', estimateTime: '2024-01-15 16:00:00' },
  { id: '4', orderNo: 'ORD202401150004', customerName: '赵六', customerPhone: '13700137000', address: '深圳市南山区科技园', goods: '办公用品', goodsType: '办公设备', weight: 12.5, volume: 0.8, amount: 3200.00, status: 'completed', createTime: '2024-01-15 08:45:33', estimateTime: '2024-01-15 15:30:00' },
  { id: '5', orderNo: 'ORD202401150005', customerName: '孙七', customerPhone: '13500135000', address: '杭州市西湖区文三路', goods: '图书', goodsType: '出版物', weight: 2.8, volume: 0.1, amount: 180.50, status: 'cancelled', createTime: '2024-01-15 14:10:28', estimateTime: '2024-01-15 19:00:00' },
  { id: '6', orderNo: 'ORD202401160001', customerName: '周八', customerPhone: '13400134000', address: '成都市武侯区天府大道', goods: '家电', goodsType: '家电', weight: 15.0, volume: 1.0, amount: 5600.00, status: 'pending', createTime: '2024-01-16 09:00:00', estimateTime: '2024-01-16 18:00:00' },
  { id: '7', orderNo: 'ORD202401160002', customerName: '吴九', customerPhone: '13300133000', address: '武汉市洪山区光谷', goods: '日用品', goodsType: '日用品', weight: 4.0, volume: 0.2, amount: 320.00, status: 'accepted', createTime: '2024-01-16 10:30:00', estimateTime: '2024-01-16 17:00:00' },
  { id: '8', orderNo: 'ORD202401170001', customerName: '郑十', customerPhone: '13200132000', address: '南京市鼓楼区中山路', goods: '服装', goodsType: '纺织品', weight: 2.0, volume: 0.15, amount: 680.00, status: 'delivering', createTime: '2024-01-17 08:15:00', estimateTime: '2024-01-17 16:30:00' },
  { id: '9', orderNo: 'ORD202401170002', customerName: '钱一', customerPhone: '13100131000', address: '西安市雁塔区高新路', goods: '数码', goodsType: '电子产品', weight: 1.5, volume: 0.1, amount: 2999.00, status: 'completed', createTime: '2024-01-17 11:00:00', estimateTime: '2024-01-17 15:00:00' },
  { id: '10', orderNo: 'ORD202401180001', customerName: '孙二', customerPhone: '13000130000', address: '重庆市渝中区解放碑', goods: '食品', goodsType: '生鲜食品', weight: 6.5, volume: 0.4, amount: 188.00, status: 'pending', createTime: '2024-01-18 09:45:00', estimateTime: '2024-01-18 19:00:00' },
])

// 按当前搜索条件得到完整过滤列表（不分页）
const getFilteredOrderList = () => {
  let data = [...(mockData.value || [])]
  if (searchForm.orderNo) data = data.filter(item => (item.orderNo || '').includes(searchForm.orderNo))
  if (searchForm.customerName) data = data.filter(item => (item.customerName || '').includes(searchForm.customerName))
  if (searchForm.status) data = data.filter(item => item.status === searchForm.status)
  if (searchForm.dateRange && searchForm.dateRange.length === 2) {
    const [start, end] = searchForm.dateRange
    const startStr = typeof start === 'string' ? start : dayjs(start).format('YYYY-MM-DD')
    const endStr = typeof end === 'string' ? end : dayjs(end).format('YYYY-MM-DD')
    data = data.filter(item => {
      const createDate = (item.createTime || '').split(' ')[0].slice(0, 10)
      return createDate >= startStr && createDate <= endStr
    })
  }
  return data
}

// 获取数据
const fetchData = async () => {
  loading.value = true
  try {
    await new Promise(resolve => setTimeout(resolve, 300))
    const data = getFilteredOrderList()
    const start = (pagination.current - 1) * pagination.size
    const end = start + pagination.size
    tableData.value = data.slice(start, end)
    pagination.total = data.length
  } catch (error) {
    console.error('获取数据失败:', error)
  } finally {
    loading.value = false
  }
}

// 日期范围变更时自动按条件刷新列表
const onDateRangeChange = () => {
  pagination.current = 1
  fetchData()
}

// 搜索
const handleSearch = () => {
  pagination.current = 1
  fetchData()
}

// 重置搜索
const resetSearch = () => {
  Object.keys(searchForm).forEach(key => {
    if (key === 'dateRange') {
      searchForm[key] = []
    } else {
      searchForm[key] = ''
    }
  })
  pagination.current = 1
  fetchData()
}

// 刷新数据
const refreshData = () => {
  fetchData()
}

// 导出数据
const handleExport = (cmd) => {
  const isBatch = cmd.startsWith('batch-')
  const data = isBatch ? selectedRows.value : getFilteredOrderList()
  if (!data.length && isBatch) {
    ElMessage.warning('请先勾选要导出的订单')
    return
  }
  if (!data.length) {
    ElMessage.warning('暂无数据可导出')
    return
  }
  const name = `订单列表_${isBatch ? '批量' : '全部'}_${dayjs().format('YYYYMMDDHHmm')}`
  if (cmd === 'batch-excel' || cmd === 'all-excel') exportToExcel(data, orderColumnsExport, name)
  else if (cmd === 'batch-pdf' || cmd === 'all-pdf') exportToPdf(data, orderColumnsExport, name)
  else if (cmd === 'batch-image' || cmd === 'all-image') {
    if (!orderTableRef.value) return
    exportToImage(orderTableRef.value, name)
  }
}

// 打印数据
const printData = () => {
  console.log('打印数据')
  // 实际打印逻辑
}

// 新建订单
const handleCreate = () => {
  currentOrder.value = {}
  formVisible.value = true
}

// 查看订单
const handleView = (row) => {
  currentOrderId.value = row.id
  currentOrderDetail.value = { ...row }
  detailVisible.value = true
}

// 编辑订单
const handleEdit = (row) => {
  currentOrder.value = { ...row }
  formVisible.value = true
}

// 删除订单
const handleDelete = async (row) => {
  const list = mockData.value || []
  const idx = list.findIndex(item => item.id === row.id)
  if (idx > -1) {
    list.splice(idx, 1)
    mockData.value = list
  }
  fetchData()
}

// 批量选择
const handleSelectionChange = (selection) => {
  selectedRows.value = selection
}

// 批量删除
const handleBatchDelete = () => {
  const ids = new Set(selectedRows.value.map(item => item.id))
  if (!ids.size) {
    ElMessage.warning('请先勾选要删除的订单')
    return
  }
  mockData.value = (mockData.value || []).filter(item => !ids.has(item.id))
  selectedRows.value = []
  fetchData()
  ElMessage.success('批量删除成功')
}

// 批量调度
const handleBatchDispatch = () => {
  console.log('批量调度:', selectedRows.value.map(item => item.id))
  // 实际批量调度逻辑
}

// 分页大小改变
const handleSizeChange = (size) => {
  pagination.size = size
  fetchData()
}

// 当前页改变
const handleCurrentChange = (current) => {
  pagination.current = current
  fetchData()
}

// 表单提交成功
const handleFormSuccess = () => {
  formVisible.value = false
  fetchData()
}

// 初始化（不设默认日期范围，便于测试时看到全部测试数据）
onMounted(() => {
  fetchData()
  if (route.query.openCreate === '1') {
    currentOrder.value = {}
    formVisible.value = true
  }
})
</script>

<style lang="scss" scoped>
.order-container {
  padding: 20px;
  background: white;
  border-radius: 6px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  min-height: calc(100vh - 200px);
}

.search-card {
  margin-bottom: 20px;
  
  :deep(.el-form-item) {
    margin-bottom: 0;
  }
}

.table-card {
  :deep(.el-card__body) {
    padding: 0;
  }
}

.table-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 20px 0;
  margin-bottom: 20px;
  
  .table-title {
    font-size: 18px;
    font-weight: bold;
    color: #303133;
  }
  
  .table-actions {
    display: flex;
    gap: 10px;
  }
}

.table-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px;
  border-top: 1px solid #ebeef5;
  
  .batch-actions {
    display: flex;
    gap: 10px;
  }
}

.goods-detail {
  p {
    margin: 5px 0;
    font-size: 12px;
    color: #666;
  }
}

:deep(.el-table) {
  .cell {
    .el-button--text {
      padding: 0;
    }
  }
}

</style>