<template>
  <div class="warehouse-list-container">
    <el-card class="search-card">
      <el-form :model="searchForm" inline>
        <el-form-item label="仓库名称">
          <el-input v-model="searchForm.name" placeholder="请输入仓库名称" clearable />
        </el-form-item>
        <el-form-item label="城市">
          <el-input v-model="searchForm.city" placeholder="请输入城市" clearable />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" :icon="Search" @click="handleSearch">搜索</el-button>
          <el-button :icon="Refresh" @click="resetSearch">重置</el-button>
          <el-button type="success" :icon="Plus" @click="handleCreate">新增仓库</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card class="table-card">
      <div class="table-header">
        <span class="table-title">仓库列表</span>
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
      <div ref="warehouseTableRef" class="warehouse-table-wrap">
      <el-table :data="tableData" v-loading="loading" @selection-change="handleSelectionChange">
        <el-table-column type="selection" width="55" />
        <el-table-column prop="name" label="仓库名称" width="150" />
        <el-table-column prop="code" label="仓库编码" width="120" />
        <el-table-column prop="city" label="城市" width="100" />
        <el-table-column prop="address" label="地址" min-width="200" />
        <el-table-column prop="manager" label="负责人" width="100" />
        <el-table-column prop="phone" label="联系电话" width="130" />
        <el-table-column label="容量使用率" width="150">
          <template #default="{ row }">
            <el-progress :percentage="getUsageRate(row)" />
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)">{{ getStatusText(row.status) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="150" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link @click="handleEdit(row)">编辑</el-button>
            <el-button type="danger" link @click="handleDelete(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
      </div>
    </el-card>

    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="600px">
      <el-form :model="formData" label-width="120px">
        <el-form-item label="仓库名称">
          <el-input v-model="formData.name" />
        </el-form-item>
        <el-form-item label="仓库编码">
          <el-input v-model="formData.code" />
        </el-form-item>
        <el-form-item label="城市">
          <el-input v-model="formData.city" />
        </el-form-item>
        <el-form-item label="地址">
          <el-input v-model="formData.address" type="textarea" />
        </el-form-item>
        <el-form-item label="负责人">
          <el-input v-model="formData.manager" />
        </el-form-item>
        <el-form-item label="联系电话">
          <el-input v-model="formData.phone" />
        </el-form-item>
        <el-form-item label="容量">
          <el-input-number v-model="formData.capacity" :min="0" style="width: 100%" />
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
import { getWarehouseList, createWarehouse, updateWarehouse, deleteWarehouse } from '@/api/modules/warehouse'
import { exportToExcel, exportToPdf, exportToImage } from '@/utils/export'

const loading = ref(false)
const tableData = ref([])
const selectedRows = ref([])
const warehouseTableRef = ref(null)

const warehouseColumnsExport = [
  { prop: 'name', label: '仓库名称' },
  { prop: 'code', label: '仓库编码' },
  { prop: 'city', label: '城市' },
  { prop: 'address', label: '地址' },
  { prop: 'manager', label: '负责人' },
  { prop: 'phone', label: '联系电话' },
  { prop: 'status', label: '状态' },
]
const searchForm = reactive({ name: '', city: '' })
const dialogVisible = ref(false)
const dialogTitle = ref('新增仓库')
const formData = reactive({
  id: null,
  name: '',
  code: '',
  city: '',
  address: '',
  manager: '',
  phone: '',
  capacity: 0,
})

const getUsageRate = (row) => {
  if (!row.capacity) return 0
  return Math.round((row.used / row.capacity) * 100)
}

const getStatusType = (status) => {
  const map = { normal: 'success', full: 'warning', maintenance: 'danger' }
  return map[status] || 'info'
}

const getStatusText = (status) => {
  const map = { normal: '正常', full: '已满', maintenance: '维护中' }
  return map[status] || '未知'
}

const loadData = async () => {
  loading.value = true
  try {
    const res = await getWarehouseList(searchForm)
    const data = res.data || res
    tableData.value = data.list || []
  } catch (error) {
    ElMessage.error('获取仓库列表失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => loadData()
const resetSearch = () => {
  Object.assign(searchForm, { name: '', city: '' })
  loadData()
}

const handleSelectionChange = (rows) => { selectedRows.value = rows || [] }

const handleExport = async (cmd) => {
  const isBatch = cmd.startsWith('batch-')
  let data = []
  if (isBatch) {
    data = selectedRows.value
    if (!data.length) {
      ElMessage.warning('请先勾选要导出的仓库')
      return
    }
  } else {
    try {
      const res = await getWarehouseList(searchForm)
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
  const name = `仓库列表_${isBatch ? '批量' : '全部'}_${dayjs().format('YYYYMMDDHHmm')}`
  if (cmd === 'batch-excel' || cmd === 'all-excel') exportToExcel(data, warehouseColumnsExport, name)
  else if (cmd === 'batch-pdf' || cmd === 'all-pdf') exportToPdf(data, warehouseColumnsExport, name)
  else if ((cmd === 'batch-image' || cmd === 'all-image') && warehouseTableRef.value) exportToImage(warehouseTableRef.value, name)
}

const handleBatchDelete = async () => {
  if (!selectedRows.value.length) {
    ElMessage.warning('请先勾选要删除的仓库')
    return
  }
  try {
    await ElMessageBox.confirm(`确定要删除选中的 ${selectedRows.value.length} 个仓库吗？`, '提示', { type: 'warning' })
    for (const row of selectedRows.value) {
      await deleteWarehouse(row.id)
    }
    ElMessage.success('批量删除成功')
    selectedRows.value = []
    loadData()
  } catch (e) {
    if (e !== 'cancel') ElMessage.error('批量删除失败')
  }
}

const handleCreate = () => {
  dialogTitle.value = '新增仓库'
  Object.assign(formData, { id: null, name: '', code: '', city: '', address: '', manager: '', phone: '', capacity: 0 })
  dialogVisible.value = true
}
const handleEdit = (row) => {
  dialogTitle.value = '编辑仓库'
  Object.assign(formData, { ...row })
  dialogVisible.value = true
}
const handleDelete = async (row) => {
  try {
    await ElMessageBox.confirm('确定要删除该仓库吗？', '提示', { type: 'warning' })
    await deleteWarehouse(row.id)
    ElMessage.success('删除成功')
    loadData()
  } catch (error) {
    if (error !== 'cancel') ElMessage.error('删除失败')
  }
}
const handleSubmit = async () => {
  try {
    if (formData.id) {
      await updateWarehouse(formData.id, formData)
      ElMessage.success('更新成功')
    } else {
      await createWarehouse(formData)
      ElMessage.success('创建成功')
    }
    dialogVisible.value = false
    loadData()
  } catch (error) {
    ElMessage.error('操作失败')
  }
}

onMounted(() => loadData())
</script>

<style lang="scss" scoped>
.warehouse-list-container {
  padding: 20px;
  background: white;
  border-radius: 6px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  min-height: calc(100vh - 200px);
}
.table-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; }
.table-title { font-weight: 600; }
.table-actions { display: flex; gap: 8px; }
.warehouse-table-wrap { overflow: auto; }
</style>
