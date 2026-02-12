<template>
  <div class="warehouse-inventory-container">
    <el-card class="search-card">
      <el-form :model="searchForm" inline>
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
        <el-form-item label="货物名称">
          <el-input v-model="searchForm.goodsName" placeholder="请输入货物名称" clearable />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" :icon="Search" @click="handleSearch">搜索</el-button>
          <el-button :icon="Refresh" @click="resetSearch">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card class="table-card">
      <div class="table-header">
        <span class="table-title">库存列表</span>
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
      <div ref="inventoryTableRef" class="inventory-table-wrap">
      <el-table :data="tableData" v-loading="loading" @selection-change="handleSelectionChange">
        <el-table-column type="selection" width="55" />
        <el-table-column prop="warehouseName" label="仓库" width="150" />
        <el-table-column prop="goodsName" label="货物名称" width="150" />
        <el-table-column prop="goodsCode" label="货物编码" width="150" />
        <el-table-column prop="category" label="类别" width="120" />
        <el-table-column prop="quantity" label="数量" width="100" />
        <el-table-column prop="unit" label="单位" width="80" />
        <el-table-column prop="price" label="单价(元)" width="100" />
        <el-table-column prop="totalValue" label="总价值(元)" width="120">
          <template #default="{ row }">¥{{ row.totalValue?.toFixed(2) }}</template>
        </el-table-column>
        <el-table-column prop="location" label="位置" width="120" />
        <el-table-column label="操作" width="150" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link @click="handleEdit(row)">编辑</el-button>
          </template>
        </el-table-column>
      </el-table>
      </div>
      <Pagination
        v-if="inventoryTotal > 0"
        :current-page="inventoryPage"
        :page-size="inventoryPageSize"
        :total="inventoryTotal"
        :page-sizes="[10, 20, 50, 100]"
        @size-change="onInventorySizeChange"
        @current-change="onInventoryPageChange"
      />
    </el-card>

    <el-dialog v-model="dialogVisible" title="编辑库存" width="500px">
      <el-form :model="formData" label-width="120px">
        <el-form-item label="数量">
          <el-input-number v-model="formData.quantity" :min="0" style="width: 100%" />
        </el-form-item>
        <el-form-item label="单价(元)">
          <el-input-number v-model="formData.price" :min="0" :precision="2" style="width: 100%" />
        </el-form-item>
        <el-form-item label="位置">
          <el-input v-model="formData.location" />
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
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { Search, Refresh, Download, ArrowDown } from '@element-plus/icons-vue'
import dayjs from 'dayjs'
import Pagination from '@/components/common/Pagination.vue'
import { getWarehouseList } from '@/api/modules/warehouse'
import { getInventoryList, updateInventory } from '@/api/modules/warehouse'
import { exportToExcel, exportToPdf, exportToImage } from '@/utils/export'

const loading = ref(false)
const fullList = ref([])
const selectedRows = ref([])
const inventoryTableRef = ref(null)

const inventoryColumnsExport = [
  { prop: 'warehouseName', label: '仓库' },
  { prop: 'goodsName', label: '货物名称' },
  { prop: 'goodsCode', label: '货物编码' },
  { prop: 'category', label: '类别' },
  { prop: 'quantity', label: '数量' },
  { prop: 'unit', label: '单位' },
  { prop: 'price', label: '单价(元)' },
  { prop: 'totalValue', label: '总价值(元)' },
  { prop: 'location', label: '位置' },
]
const warehouses = ref([])
const searchForm = reactive({ warehouseId: null, goodsName: '' })
const inventoryPage = ref(1)
const inventoryPageSize = ref(10)
const inventoryTotal = computed(() => fullList.value.length)
const tableData = computed(() => {
  const start = (inventoryPage.value - 1) * inventoryPageSize.value
  return fullList.value.slice(start, start + inventoryPageSize.value)
})
const onInventorySizeChange = (size) => {
  inventoryPageSize.value = size
  inventoryPage.value = 1
}
const onInventoryPageChange = (page) => {
  inventoryPage.value = page
}
const dialogVisible = ref(false)
const formData = reactive({ id: null, quantity: 0, price: 0, location: '' })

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
    const res = await getInventoryList(searchForm)
    const data = res.data || res
    fullList.value = data.list || []
    inventoryPage.value = 1
  } catch (error) {
    ElMessage.error('获取库存列表失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => loadData()
const resetSearch = () => {
  Object.assign(searchForm, { warehouseId: null, goodsName: '' })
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
    data = fullList.value
    if (!data.length) {
      ElMessage.warning('暂无数据可导出')
      return
    }
  }
  const name = `库存列表_${isBatch ? '批量' : '全部'}_${dayjs().format('YYYYMMDDHHmm')}`
  if (cmd === 'batch-excel' || cmd === 'all-excel') exportToExcel(data, inventoryColumnsExport, name)
  else if (cmd === 'batch-pdf' || cmd === 'all-pdf') exportToPdf(data, inventoryColumnsExport, name)
  else if ((cmd === 'batch-image' || cmd === 'all-image') && inventoryTableRef.value) exportToImage(inventoryTableRef.value, name)
}

const handleEdit = (row) => {
  Object.assign(formData, { id: row.id, quantity: row.quantity, price: row.price, location: row.location })
  dialogVisible.value = true
}
const handleSubmit = async () => {
  try {
    await updateInventory(formData.id, formData)
    ElMessage.success('更新成功')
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
.warehouse-inventory-container {
  padding: 20px;
  background: white;
  border-radius: 6px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  min-height: calc(100vh - 200px);
}
.table-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; }
.table-title { font-weight: 600; }
.table-actions { display: flex; gap: 8px; }
.inventory-table-wrap { overflow: auto; }
</style>
