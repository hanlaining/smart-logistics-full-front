<template>
  <div class="system-config-container">
    <el-card>
      <template #header>
        <span>系统配置</span>
      </template>

      <el-table :data="tableData" v-loading="loading">
        <el-table-column prop="key" label="配置键" width="200" />
        <el-table-column prop="description" label="描述" min-width="200" />
        <el-table-column prop="value" label="配置值" min-width="200">
          <template #default="{ row }">
            <el-input
              v-if="row.type === 'string'"
              v-model="row.value"
              @blur="handleUpdate(row)"
              style="width: 100%"
            />
            <el-input-number
              v-else-if="row.type === 'number'"
              v-model="row.value"
              @blur="handleUpdate(row)"
              style="width: 100%"
            />
            <el-switch
              v-else-if="row.type === 'boolean'"
              v-model="row.value"
              :active-value="true"
              :inactive-value="false"
              @change="handleUpdate(row)"
            />
            <span v-else>{{ row.value }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="type" label="类型" width="100" />
      </el-table>
    </el-card>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { getConfigList, updateConfig } from '@/api/modules/system'

const loading = ref(false)
const tableData = ref([])

const loadData = async () => {
  loading.value = true
  try {
    const res = await getConfigList()
    const data = res.data || res
    tableData.value = Array.isArray(data) ? data : []
  } catch (error) {
    ElMessage.error('获取配置列表失败')
  } finally {
    loading.value = false
  }
}

const handleUpdate = async (row) => {
  try {
    await updateConfig(row.key, row.value)
    ElMessage.success('配置更新成功')
  } catch (error) {
    ElMessage.error('更新失败')
    loadData() // 恢复原值
  }
}

onMounted(() => loadData())
</script>

<style lang="scss" scoped>
.system-config-container {
  padding: 20px;
  background: white;
  border-radius: 6px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  min-height: calc(100vh - 200px);
}
</style>
