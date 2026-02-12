<template>
  <div class="system-menu-container">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>菜单管理</span>
          <el-button type="success" :icon="Plus" @click="handleCreate">新增菜单</el-button>
        </div>
      </template>

      <el-table :data="tableData" v-loading="loading" row-key="id" :tree-props="{ children: 'children' }">
        <el-table-column prop="title" label="菜单名称" width="200" />
        <el-table-column prop="name" label="菜单标识" width="150" />
        <el-table-column prop="path" label="路径" width="200" />
        <el-table-column prop="icon" label="图标" width="100" />
        <el-table-column prop="sort" label="排序" width="80" />
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link @click="handleEdit(row)">编辑</el-button>
            <el-button type="danger" link @click="handleDelete(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
      <Pagination
        v-if="menuTotal > 0"
        :current-page="menuPage"
        :page-size="menuPageSize"
        :total="menuTotal"
        :page-sizes="[10, 20, 50]"
        @size-change="onMenuSizeChange"
        @current-change="onMenuPageChange"
      />
    </el-card>

    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="600px">
      <el-form :model="formData" label-width="120px">
        <el-form-item label="菜单名称">
          <el-input v-model="formData.title" />
        </el-form-item>
        <el-form-item label="菜单标识">
          <el-input v-model="formData.name" />
        </el-form-item>
        <el-form-item label="路径">
          <el-input v-model="formData.path" />
        </el-form-item>
        <el-form-item label="图标">
          <el-input v-model="formData.icon" />
        </el-form-item>
        <el-form-item label="父菜单">
          <el-select v-model="formData.parentId" placeholder="请选择父菜单" style="width: 100%">
            <el-option label="无" :value="0" />
            <el-option v-for="menu in fullMenuList" :key="menu.id" :label="menu.title" :value="menu.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="排序">
          <el-input-number v-model="formData.sort" :min="0" style="width: 100%" />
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
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus } from '@element-plus/icons-vue'
import { getMenuList, createMenu, updateMenu, deleteMenu } from '@/api/modules/system'
import Pagination from '@/components/common/Pagination.vue'

const loading = ref(false)
const fullMenuList = ref([])
const menuPage = ref(1)
const menuPageSize = ref(10)
const menuTotal = computed(() => fullMenuList.value.length)
const tableData = computed(() => {
  const start = (menuPage.value - 1) * menuPageSize.value
  return fullMenuList.value.slice(start, start + menuPageSize.value)
})
const onMenuSizeChange = (size) => {
  menuPageSize.value = size
  menuPage.value = 1
}
const onMenuPageChange = (page) => {
  menuPage.value = page
}
const dialogVisible = ref(false)
const dialogTitle = ref('新增菜单')
const formData = reactive({
  id: null,
  title: '',
  name: '',
  path: '',
  icon: '',
  parentId: 0,
  sort: 0,
})

const loadData = async () => {
  loading.value = true
  try {
    const res = await getMenuList()
    const data = res.data || res
    fullMenuList.value = Array.isArray(data) ? data : []
    menuPage.value = 1
  } catch (error) {
    ElMessage.error('获取菜单列表失败')
  } finally {
    loading.value = false
  }
}

const handleCreate = () => {
  dialogTitle.value = '新增菜单'
  Object.assign(formData, { id: null, title: '', name: '', path: '', icon: '', parentId: 0, sort: 0 })
  dialogVisible.value = true
}
const handleEdit = (row) => {
  dialogTitle.value = '编辑菜单'
  Object.assign(formData, { ...row })
  dialogVisible.value = true
}
const handleDelete = async (row) => {
  try {
    await ElMessageBox.confirm('确定要删除该菜单吗？', '提示', { type: 'warning' })
    await deleteMenu(row.id)
    ElMessage.success('删除成功')
    loadData()
  } catch (error) {
    if (error !== 'cancel') ElMessage.error('删除失败')
  }
}
const handleSubmit = async () => {
  try {
    if (formData.id) {
      await updateMenu(formData.id, formData)
      ElMessage.success('更新成功')
    } else {
      await createMenu(formData)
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
.system-menu-container {
  padding: 20px;
  background: white;
  border-radius: 6px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  min-height: calc(100vh - 200px);

  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
}
</style>
