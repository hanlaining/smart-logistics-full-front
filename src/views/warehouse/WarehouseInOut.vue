<template>
  <div class="warehouse-in-out-container">
    <el-card class="search-card">
      <el-form :model="searchForm" inline>
        <el-form-item label="记录编号">
          <el-input
            v-model="searchForm.recordNo"
            placeholder="请输入记录编号"
            clearable
            style="width: 180px"
            @change="handleSearch"
          />
        </el-form-item>
        <el-form-item label="记录类型">
          <el-select
            v-model="searchForm.type"
            placeholder="请选择类型"
            clearable
            style="width: 140px"
            @change="handleSearch"
          >
            <el-option label="入库" value="in" />
            <el-option label="出库" value="out" />
          </el-select>
        </el-form-item>
        <el-form-item label="仓库">
          <el-select
            v-model="searchForm.warehouseId"
            placeholder="请选择仓库"
            clearable
            style="width: 200px"
            @change="handleSearch"
          >
            <el-option v-for="wh in warehouses" :key="wh.id" :label="wh.name" :value="wh.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-select
            v-model="searchForm.status"
            placeholder="请选择状态"
            clearable
            style="width: 140px"
            @change="handleSearch"
          >
            <el-option label="待处理" value="pending" />
            <el-option label="已完成" value="completed" />
            <el-option label="已取消" value="cancelled" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" :icon="Search" @click="handleSearch">搜索</el-button>
          <el-button :icon="Refresh" @click="resetSearch">重置</el-button>
          <el-button type="success" :icon="Plus" @click="handleCreate('in')">新增入库</el-button>
          <el-button type="warning" :icon="Plus" @click="handleCreate('out')">新增出库</el-button>
        </el-form-item>
      </el-form>
      <div class="search-tip">入库单点击「完成」即视为出库；预留接口可同步至外部 WMS/第三方平台。</div>
    </el-card>

    <el-card class="table-card">
      <div class="table-header">
        <span class="table-title">出入库记录</span>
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
        </div>
      </div>
      <div ref="inOutTableRef" class="inout-table-wrap">
      <el-table :data="tableData" v-loading="loading" @selection-change="handleSelectionChange">
        <el-table-column type="selection" width="55" />
        <el-table-column prop="recordNo" label="记录编号" width="180" />
        <el-table-column prop="type" label="类型" width="80">
          <template #default="{ row }">
            <el-tag :type="row.type === 'in' ? 'success' : 'warning'">{{ row.type === 'in' ? '入库' : '出库' }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="warehouseName" label="仓库" width="150" />
        <el-table-column prop="goodsName" label="货物名称" width="150" />
        <el-table-column prop="quantity" label="数量" width="100" />
        <el-table-column prop="operator" label="操作员" width="100" />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)">{{ getStatusText(row.status) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="remark" label="备注" min-width="150" />
        <el-table-column prop="createTime" label="创建时间" width="180" />
        <el-table-column label="操作" width="150" fixed="right">
          <template #default="{ row }">
            <el-button v-if="row.status === 'pending'" type="primary" link @click="handleUpdateStatus(row, 'completed')">完成</el-button>
            <el-button v-if="row.status === 'pending'" type="danger" link @click="handleUpdateStatus(row, 'cancelled')">取消</el-button>
          </template>
        </el-table-column>
      </el-table>
      </div>
      <Pagination
        v-if="inOutTotal > 0"
        :current-page="inOutPage"
        :page-size="inOutPageSize"
        :total="inOutTotal"
        :page-sizes="[10, 20, 50, 100]"
        @size-change="onInOutSizeChange"
        @current-change="onInOutPageChange"
      />
    </el-card>

    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="600px">
      <el-form :model="formData" label-width="120px">
        <el-form-item label="类型">
          <el-tag :type="formData.type === 'in' ? 'success' : 'warning'">{{ formData.type === 'in' ? '入库' : '出库' }}</el-tag>
        </el-form-item>
        <el-form-item label="仓库">
          <el-select v-model="formData.warehouseId" style="width: 100%">
            <el-option v-for="wh in warehouses" :key="wh.id" :label="wh.name" :value="wh.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="货物名称">
          <el-input v-model="formData.goodsName" />
        </el-form-item>
        <el-form-item label="数量">
          <el-input-number v-model="formData.quantity" :min="1" style="width: 100%" />
        </el-form-item>
        <el-form-item label="操作员">
          <el-input v-model="formData.operator" />
        </el-form-item>
        <el-form-item label="备注">
          <el-input v-model="formData.remark" type="textarea" :rows="3" />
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
import { ElMessage } from 'element-plus'
import { Search, Refresh, Plus, Download, ArrowDown } from '@element-plus/icons-vue'
import dayjs from 'dayjs'
import Pagination from '@/components/common/Pagination.vue'
import { getWarehouseList } from '@/api/modules/warehouse'
import { getInOutRecords, createInRecord, createOutRecord, updateInOutRecordStatus } from '@/api/modules/warehouse'
import { notifyPlatformInOut } from '@/api/modules/warehousePlatform'
import { exportToExcel, exportToPdf, exportToImage } from '@/utils/export'

const loading = ref(false)
const tableData = ref([])
const selectedRows = ref([])
const inOutTableRef = ref(null)

const inOutColumnsExport = [
  { prop: 'recordNo', label: '记录编号' },
  { prop: 'type', label: '类型' },
  { prop: 'warehouseName', label: '仓库' },
  { prop: 'goodsName', label: '货物名称' },
  { prop: 'quantity', label: '数量' },
  { prop: 'operator', label: '操作员' },
  { prop: 'status', label: '状态' },
  { prop: 'remark', label: '备注' },
  { prop: 'createTime', label: '创建时间' },
]
const warehouses = ref([])
const searchForm = reactive({ recordNo: '', type: '', warehouseId: null, status: '' })
const inOutPage = ref(1)
const inOutPageSize = ref(10)
const inOutTotal = ref(0)
const onInOutSizeChange = (size) => {
  inOutPageSize.value = size
  inOutPage.value = 1
  loadData()
}
const onInOutPageChange = (page) => {
  inOutPage.value = page
  loadData()
}
const dialogVisible = ref(false)
const dialogTitle = ref('新增记录')
const formData = reactive({
  type: 'in',
  warehouseId: '',
  goodsName: '',
  quantity: 1,
  operator: '',
  remark: '',
})

const getStatusType = (status) => {
  const map = { pending: 'warning', completed: 'success', cancelled: 'info' }
  return map[status] || 'info'
}

const getStatusText = (status) => {
  const map = { pending: '待处理', completed: '已完成', cancelled: '已取消' }
  return map[status] || '未知'
}

const loadWarehouses = async () => {
  try {
    const res = await getWarehouseList()
    const data = res.data || res
    warehouses.value = data.list || []
  } catch (error) {
    console.error('获取仓库列表失败')
  }
}

const loadData = async () => {
  loading.value = true
  try {
    const res = await getInOutRecords({
      recordNo: searchForm.recordNo?.trim() || undefined,
      type: searchForm.type || undefined,
      warehouseId: searchForm.warehouseId || undefined,
      status: searchForm.status || undefined,
      page: inOutPage.value,
      pageSize: inOutPageSize.value,
    })
    const data = res.data || res
    tableData.value = data.list || []
    inOutTotal.value = data.total ?? 0
  } catch (error) {
    ElMessage.error('获取记录失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  inOutPage.value = 1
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
      const res = await getInOutRecords({
        recordNo: searchForm.recordNo?.trim() || undefined,
        type: searchForm.type || undefined,
        warehouseId: searchForm.warehouseId || undefined,
        status: searchForm.status || undefined,
        page: 1,
        pageSize: 9999,
      })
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
  const name = `出入库记录_${isBatch ? '批量' : '全部'}_${dayjs().format('YYYYMMDDHHmm')}`
  if (cmd === 'batch-excel' || cmd === 'all-excel') exportToExcel(data, inOutColumnsExport, name)
  else if (cmd === 'batch-pdf' || cmd === 'all-pdf') exportToPdf(data, inOutColumnsExport, name)
  else if ((cmd === 'batch-image' || cmd === 'all-image') && inOutTableRef.value) exportToImage(inOutTableRef.value, name)
}
const resetSearch = () => {
  Object.assign(searchForm, { recordNo: '', type: '', warehouseId: null, status: '' })
  inOutPage.value = 1
  loadData()
}
const handleCreate = (type) => {
  dialogTitle.value = type === 'in' ? '新增入库' : '新增出库'
  Object.assign(formData, { type, warehouseId: '', goodsName: '', quantity: 1, operator: '', remark: '' })
  dialogVisible.value = true
}
const handleUpdateStatus = async (row, status) => {
  try {
    await updateInOutRecordStatus(row.id, status)
    // 完成即出库：预留接口，便于后期与 WMS/第三方平台对接（入库单完成时同步为出库）
    await notifyPlatformInOut({ ...row, status }, status === 'completed' ? 'completed' : status)
    ElMessage.success('状态更新成功')
    loadData()
  } catch (error) {
    ElMessage.error('操作失败')
  }
}
const handleSubmit = async () => {
  try {
    let record
    if (formData.type === 'in') {
      const res = await createInRecord(formData)
      record = res?.data ?? { ...formData, type: 'in' }
      await notifyPlatformInOut(record, 'in')
    } else {
      const res = await createOutRecord(formData)
      record = res?.data ?? { ...formData, type: 'out' }
      await notifyPlatformInOut(record, 'out')
    }
    ElMessage.success('创建成功')
    dialogVisible.value = false
    loadData()
  } catch (error) {
    ElMessage.error('操作失败')
  }
}

onMounted(async () => {
  await loadWarehouses()
  loadData()
})
</script>

<style lang="scss" scoped>
.warehouse-in-out-container {
  padding: 20px;
  background: white;
  border-radius: 6px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  min-height: calc(100vh - 200px);
}
.search-tip {
  margin-top: 8px;
  font-size: 12px;
  color: #909399;
}
.table-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; }
.table-title { font-weight: 600; }
.table-actions { display: flex; gap: 8px; }
.inout-table-wrap { overflow: auto; }
</style>
