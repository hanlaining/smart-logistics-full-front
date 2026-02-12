<template>
  <div class="system-role-container">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>角色管理</span>
          <el-button type="success" :icon="Plus" @click="handleCreate">新增角色</el-button>
        </div>
      </template>

      <el-table :data="tableData" v-loading="loading">
        <el-table-column prop="nameCn" label="角色名称" width="150" />
        <el-table-column prop="name" label="角色标识" width="150" />
        <el-table-column prop="description" label="描述" min-width="200" />
        <el-table-column prop="permissions" label="权限" min-width="300">
          <template #default="{ row }">
            <el-tag v-for="perm in (row.permissions || [])" :key="perm" style="margin-right: 5px">{{ perm }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="150" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link @click="handleEdit(row)">编辑</el-button>
            <el-button type="danger" link @click="handleDelete(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
      <Pagination
        v-if="roleTotal > 0"
        :current-page="rolePage"
        :page-size="rolePageSize"
        :total="roleTotal"
        :page-sizes="[10, 20, 50]"
        @size-change="onRoleSizeChange"
        @current-change="onRolePageChange"
      />
    </el-card>

    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="600px">
      <el-form :model="formData" label-width="120px">
        <el-form-item label="角色名称">
          <el-input v-model="formData.nameCn" />
        </el-form-item>
        <el-form-item label="角色标识">
          <el-input v-model="formData.name" />
        </el-form-item>
        <el-form-item label="描述">
          <el-input v-model="formData.description" type="textarea" :rows="3" />
        </el-form-item>
        <el-form-item label="权限">
          <el-checkbox-group v-model="formData.permissions">
            <el-checkbox label="order:manage">订单管理</el-checkbox>
            <el-checkbox label="dispatch:manage">调度管理</el-checkbox>
            <el-checkbox label="vehicle:view">车辆查看</el-checkbox>
            <el-checkbox label="warehouse:manage">仓库管理</el-checkbox>
            <el-checkbox label="system:manage">系统管理</el-checkbox>
          </el-checkbox-group>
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
import { getRoleList, createRole, updateRole, deleteRole } from '@/api/modules/system'
import Pagination from '@/components/common/Pagination.vue'

const loading = ref(false)
const fullRoleList = ref([])
const rolePage = ref(1)
const rolePageSize = ref(10)
const roleTotal = computed(() => fullRoleList.value.length)
const tableData = computed(() => {
  const start = (rolePage.value - 1) * rolePageSize.value
  return fullRoleList.value.slice(start, start + rolePageSize.value)
})
const onRoleSizeChange = (size) => {
  rolePageSize.value = size
  rolePage.value = 1
}
const onRolePageChange = (page) => {
  rolePage.value = page
}
const dialogVisible = ref(false)
const dialogTitle = ref('新增角色')
const formData = reactive({
  id: null,
  nameCn: '',
  name: '',
  description: '',
  permissions: [],
})

const loadData = async () => {
  loading.value = true
  try {
    const res = await getRoleList()
    const data = res.data || res
    fullRoleList.value = Array.isArray(data) ? data : []
    rolePage.value = 1
  } catch (error) {
    ElMessage.error('获取角色列表失败')
  } finally {
    loading.value = false
  }
}

const handleCreate = () => {
  dialogTitle.value = '新增角色'
  Object.assign(formData, { id: null, nameCn: '', name: '', description: '', permissions: [] })
  dialogVisible.value = true
}
const handleEdit = (row) => {
  dialogTitle.value = '编辑角色'
  Object.assign(formData, { ...row, permissions: Array.isArray(row.permissions) ? row.permissions : [] })
  dialogVisible.value = true
}
const handleDelete = async (row) => {
  try {
    await ElMessageBox.confirm('确定要删除该角色吗？', '提示', { type: 'warning' })
    await deleteRole(row.id)
    ElMessage.success('删除成功')
    loadData()
  } catch (error) {
    if (error !== 'cancel') ElMessage.error('删除失败')
  }
}
const handleSubmit = async () => {
  try {
    if (formData.id) {
      await updateRole(formData.id, formData)
      ElMessage.success('更新成功')
    } else {
      await createRole(formData)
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
.system-role-container {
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
