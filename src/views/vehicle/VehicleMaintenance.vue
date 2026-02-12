<template>
  <div class="vehicle-maintenance-container">
    <el-card class="search-card">
      <el-form :model="searchForm" inline>
        <el-form-item label="车牌号">
          <el-input v-model="searchForm.vehiclePlate" placeholder="请输入车牌号" clearable />
        </el-form-item>
        <el-form-item label="维保类型">
          <el-select v-model="searchForm.type" placeholder="请选择类型" clearable style="width: 140px" @change="handleSearch">
            <el-option label="日常保养" value="日常保养" />
            <el-option label="故障维修" value="故障维修" />
            <el-option label="年检" value="年检" />
            <el-option label="更换零件" value="更换零件" />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="searchForm.status" placeholder="请选择状态" clearable style="width: 120px" @change="handleSearch">
            <el-option label="待处理" value="pending" />
            <el-option label="处理中" value="processing" />
            <el-option label="已完成" value="completed" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" :icon="Search" @click="handleSearch">搜索</el-button>
          <el-button :icon="Refresh" @click="resetSearch">重置</el-button>
          <el-button type="success" :icon="Plus" @click="handleCreate">新增记录</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card class="table-card">
      <div class="table-header">
        <span class="table-title">维保记录</span>
        <div class="table-actions">
          <el-dropdown trigger="click" @command="(cmd) => handleExport(cmd)">
            <el-button :icon="Download">
              导出<el-icon class="el-icon--right"><ArrowDown /></el-icon>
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
          <el-button :disabled="selectedRows.length === 0" @click="handleBatchDelete">批量删除</el-button>
        </div>
      </div>
      <div ref="maintenanceTableRef" class="maintenance-table-wrap">
      <el-table :data="tableData" v-loading="loading" @selection-change="handleSelectionChange">
        <el-table-column type="selection" width="55" />
        <el-table-column prop="vehiclePlate" label="车牌号" width="120" />
        <el-table-column prop="type" label="维保类型" width="120" />
        <el-table-column prop="description" label="描述" min-width="200" />
        <el-table-column prop="cost" label="费用(元)" width="120">
          <template #default="{ row }">¥{{ row.cost?.toFixed(2) }}</template>
        </el-table-column>
        <el-table-column prop="operator" label="操作员" width="100" />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)">{{ getStatusText(row.status) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="startTime" label="开始时间" width="180" />
        <el-table-column prop="endTime" label="结束时间" width="180" />
        <el-table-column label="操作" width="150" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link @click="handleEdit(row)">编辑</el-button>
            <el-button type="danger" link @click="handleDelete(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
      </div>
      <Pagination
        :current-page="pagination.page"
        :page-size="pagination.pageSize"
        :total="pagination.total"
        :page-sizes="[10, 20, 50, 100]"
        @size-change="handleSizeChange"
        @current-change="handlePageChange"
      />
    </el-card>

    <!-- 编辑对话框 -->
    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="600px">
      <el-form :model="formData" label-width="120px">
        <el-form-item label="车牌号">
          <el-input v-model="formData.vehiclePlate" />
        </el-form-item>
        <el-form-item label="维保类型">
          <el-select v-model="formData.type" style="width: 100%">
            <el-option label="日常保养" value="日常保养" />
            <el-option label="故障维修" value="故障维修" />
            <el-option label="年检" value="年检" />
            <el-option label="更换零件" value="更换零件" />
          </el-select>
        </el-form-item>
        <el-form-item label="描述">
          <el-input v-model="formData.description" type="textarea" :rows="3" />
        </el-form-item>
        <el-form-item label="费用(元)">
          <el-input-number v-model="formData.cost" :min="0" style="width: 100%" />
        </el-form-item>
        <el-form-item label="操作员">
          <el-input v-model="formData.operator" />
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="formData.status" style="width: 100%">
            <el-option label="待处理" value="pending" />
            <el-option label="处理中" value="processing" />
            <el-option label="已完成" value="completed" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search, Refresh, Plus, Download, ArrowDown } from '@element-plus/icons-vue'
import dayjs from 'dayjs'
import { getMaintenanceRecords, createMaintenanceRecord, updateMaintenanceRecord, deleteMaintenanceRecord } from '@/api/modules/vehicle'
import { exportToExcel, exportToPdf, exportToImage } from '@/utils/export'
import Pagination from '@/components/common/Pagination.vue'

const loading = ref(false)
const tableData = ref([])
const selectedRows = ref([])
const maintenanceTableRef = ref(null)

const maintenanceColumnsExport = [
  { prop: 'vehiclePlate', label: '车牌号' },
  { prop: 'type', label: '维保类型' },
  { prop: 'description', label: '描述' },
  { prop: 'cost', label: '费用(元)' },
  { prop: 'operator', label: '操作员' },
  { prop: 'status', label: '状态' },
  { prop: 'startTime', label: '开始时间' },
  { prop: 'endTime', label: '结束时间' },
]
const searchForm = reactive({
  vehiclePlate: '',
  type: '',
  status: '',
})
const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0,
})
const dialogVisible = ref(false)
const dialogTitle = ref('新增维保记录')
const formData = reactive({
  id: null,
  vehiclePlate: '',
  type: '',
  description: '',
  cost: 0,
  operator: '',
  status: 'pending',
})

const getStatusType = (status) => {
  const map = { pending: 'warning', processing: 'info', completed: 'success' }
  return map[status] || 'info'
}

const getStatusText = (status) => {
  const map = { pending: '待处理', processing: '处理中', completed: '已完成' }
  return map[status] || '未知'
}

const loadData = async () => {
  loading.value = true
  try {
    const res = await getMaintenanceRecords({ ...searchForm, page: pagination.page, pageSize: pagination.pageSize })
    const data = res.data || res
    tableData.value = data.list || []
    pagination.total = data.total || 0
  } catch (error) {
    ElMessage.error('获取维保记录失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  pagination.page = 1
  loadData()
}

const handleSelectionChange = (rows) => { selectedRows.value = rows || [] }

const handleExport = async (cmd) => {
  const isBatch = cmd.startsWith('batch-')
  let data = []
  if (isBatch) {
    data = selectedRows.value
    if (!data.length) {
      ElMessage.warning('请先勾选要导出的记录')
      return
    }
  } else {
    try {
      const res = await getMaintenanceRecords({ ...searchForm, page: 1, pageSize: 9999 })
      const d = res.data || res
      data = d.list || []
    } catch (e) {
      ElMessage.error('获取全部数据失败')
      return
    }
    if (!data.length) {
      ElMessage.warning('暂无数据可导出')
      return
    }
  }
  const name = `维保记录_${isBatch ? '批量' : '全部'}_${dayjs().format('YYYYMMDDHHmm')}`
  if (cmd === 'batch-excel' || cmd === 'all-excel') exportToExcel(data, maintenanceColumnsExport, name)
  else if (cmd === 'batch-pdf' || cmd === 'all-pdf') exportToPdf(data, maintenanceColumnsExport, name)
  else if ((cmd === 'batch-image' || cmd === 'all-image') && maintenanceTableRef.value) exportToImage(maintenanceTableRef.value, name)
}

const handleBatchDelete = async () => {
  if (!selectedRows.value.length) {
    ElMessage.warning('请先勾选要删除的记录')
    return
  }
  try {
    await ElMessageBox.confirm(`确定要删除选中的 ${selectedRows.value.length} 条维保记录吗？`, '提示', { type: 'warning' })
    for (const row of selectedRows.value) {
      await deleteMaintenanceRecord(row.id)
    }
    ElMessage.success('批量删除成功')
    selectedRows.value = []
    loadData()
  } catch (e) {
    if (e !== 'cancel') ElMessage.error('批量删除失败')
  }
}

const resetSearch = () => {
  Object.assign(searchForm, { vehiclePlate: '', type: '', status: '' })
  handleSearch()
}

const handleCreate = () => {
  dialogTitle.value = '新增维保记录'
  Object.assign(formData, {
    id: null,
    vehiclePlate: '',
    type: '',
    description: '',
    cost: 0,
    operator: '',
    status: 'pending',
  })
  dialogVisible.value = true
}

const handleEdit = (row) => {
  dialogTitle.value = '编辑维保记录'
  Object.assign(formData, { ...row })
  dialogVisible.value = true
}

const handleDelete = async (row) => {
  try {
    await ElMessageBox.confirm('确定要删除该记录吗？', '提示', { type: 'warning' })
    await deleteMaintenanceRecord(row.id)
    ElMessage.success('删除成功')
    loadData()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('删除失败')
    }
  }
}

const handleSubmit = async () => {
  try {
    if (formData.id) {
      await updateMaintenanceRecord(formData.id, formData)
      ElMessage.success('更新成功')
    } else {
      await createMaintenanceRecord(formData)
      ElMessage.success('创建成功')
    }
    dialogVisible.value = false
    loadData()
  } catch (error) {
    ElMessage.error('操作失败')
  }
}

const handleSizeChange = (size) => {
  pagination.pageSize = size
  pagination.page = 1
  loadData()
}
const handlePageChange = (page) => {
  pagination.page = page
  loadData()
}

onMounted(() => {
  loadData()
})
</script>

<style lang="scss" scoped>
.vehicle-maintenance-container {
  padding: 20px;
  background: white;
  border-radius: 6px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  min-height: calc(100vh - 200px);
}
.table-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; }
.table-title { font-weight: 600; }
.table-actions { display: flex; gap: 8px; }
.maintenance-table-wrap { overflow: auto; }
</style>
