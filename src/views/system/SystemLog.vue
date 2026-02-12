<template>
  <div class="system-log-container">
    <el-card class="search-card">
      <el-form :model="searchForm" inline>
        <el-form-item label="操作员">
          <el-input v-model="searchForm.operator" placeholder="请输入操作员" clearable />
        </el-form-item>
        <el-form-item label="模块">
          <el-select v-model="searchForm.module" placeholder="请选择模块" clearable style="width: 140px" @change="handleSearch">
            <el-option label="订单" value="order" />
            <el-option label="车辆" value="vehicle" />
            <el-option label="仓库" value="warehouse" />
            <el-option label="用户" value="user" />
            <el-option label="系统" value="system" />
          </el-select>
        </el-form-item>
        <el-form-item label="操作">
          <el-select v-model="searchForm.action" placeholder="请选择操作" clearable style="width: 140px" @change="handleSearch">
            <el-option label="创建" value="create" />
            <el-option label="更新" value="update" />
            <el-option label="删除" value="delete" />
            <el-option label="登录" value="login" />
            <el-option label="登出" value="logout" />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="searchForm.status" placeholder="请选择状态" clearable style="width: 120px" @change="handleSearch">
            <el-option label="成功" value="success" />
            <el-option label="失败" value="failed" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" :icon="Search" @click="handleSearch">搜索</el-button>
          <el-button :icon="Refresh" @click="resetSearch">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card class="table-card">
      <div class="table-header">
        <span class="table-title">系统日志</span>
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
      <div ref="logTableRef" class="log-table-wrap">
      <el-table :data="tableData" v-loading="loading" @selection-change="handleSelectionChange">
        <el-table-column type="selection" width="55" />
        <el-table-column prop="operator" label="操作员" width="120" />
        <el-table-column prop="module" label="模块" width="100" />
        <el-table-column prop="action" label="操作" width="100" />
        <el-table-column prop="content" label="内容" min-width="200" />
        <el-table-column prop="ip" label="IP地址" width="130" />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="row.status === 'success' ? 'success' : 'danger'">{{ row.status === 'success' ? '成功' : '失败' }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="时间" width="180" />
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
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { Search, Refresh, Download, ArrowDown } from '@element-plus/icons-vue'
import dayjs from 'dayjs'
import { getLogList } from '@/api/modules/system'
import { exportToExcel, exportToPdf, exportToImage } from '@/utils/export'
import Pagination from '@/components/common/Pagination.vue'

const loading = ref(false)
const tableData = ref([])
const selectedRows = ref([])
const logTableRef = ref(null)

const logColumnsExport = [
  { prop: 'operator', label: '操作员' },
  { prop: 'module', label: '模块' },
  { prop: 'action', label: '操作' },
  { prop: 'content', label: '内容' },
  { prop: 'ip', label: 'IP地址' },
  { prop: 'status', label: '状态' },
  { prop: 'createTime', label: '时间' },
]
const searchForm = reactive({
  operator: '',
  module: '',
  action: '',
  status: '',
})
const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0,
})

const loadData = async () => {
  loading.value = true
  try {
    const res = await getLogList({
      operator: searchForm.operator,
      module: searchForm.module,
      action: searchForm.action,
      status: searchForm.status,
      page: pagination.page,
      pageSize: pagination.pageSize
    })
    const data = res?.data ?? res
    tableData.value = data?.list ?? []
    pagination.total = data?.total ?? 0
  } catch (error) {
    ElMessage.error('获取日志列表失败')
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
      ElMessage.warning('请先勾选要导出的日志')
      return
    }
  } else {
    try {
      const res = await getLogList({
        operator: searchForm.operator,
        module: searchForm.module,
        action: searchForm.action,
        status: searchForm.status,
        page: 1,
        pageSize: 9999,
      })
      const d = res?.data ?? res
      data = d?.list ?? []
    } catch (e) {
      ElMessage.error('获取全部数据失败')
      return
    }
    if (!data.length) {
      ElMessage.warning('暂无数据可导出')
      return
    }
  }
  const name = `系统日志_${isBatch ? '批量' : '全部'}_${dayjs().format('YYYYMMDDHHmm')}`
  if (cmd === 'batch-excel' || cmd === 'all-excel') exportToExcel(data, logColumnsExport, name)
  else if (cmd === 'batch-pdf' || cmd === 'all-pdf') exportToPdf(data, logColumnsExport, name)
  else if ((cmd === 'batch-image' || cmd === 'all-image') && logTableRef.value) exportToImage(logTableRef.value, name)
}

const resetSearch = () => {
  Object.assign(searchForm, { operator: '', module: '', action: '', status: '' })
  handleSearch()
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

onMounted(() => loadData())
</script>

<style lang="scss" scoped>
.system-log-container {
  padding: 20px;
  background: white;
  border-radius: 6px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  min-height: calc(100vh - 200px);
}
.table-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; }
.table-title { font-weight: 600; }
.table-actions { display: flex; gap: 8px; }
.log-table-wrap { overflow: auto; }
</style>
