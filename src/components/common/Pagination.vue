<template>
  <div v-if="total > 0" class="pagination-wrapper">
    <span v-if="showTotal" class="pagination-total">共 {{ total }} 条</span>
    <el-pagination
      :current-page="currentPage"
      :page-size="pageSize"
      :page-sizes="pageSizes"
      :total="total"
      :layout="layout"
      :small="small"
      :background="background"
      @size-change="onSizeChange"
      @current-change="onCurrentChange"
    />
  </div>
</template>

<script setup>
/**
 * 通用分页组件 - 用于列表页分页展示，支持用户自主选择每页条数
 * 使用方式：
 *   <Pagination
 *     :current-page="pagination.page"
 *     :page-size="pagination.pageSize"
 *     :total="pagination.total"
 *     :page-sizes="[10, 20, 50, 100]"
 *     @size-change="handleSizeChange"
 *     @current-change="handlePageChange"
 *   />
 */
const props = defineProps({
  /** 当前页码 */
  currentPage: {
    type: Number,
    default: 1
  },
  /** 每页条数，默认 10 */
  pageSize: {
    type: Number,
    default: 10
  },
  /** 总条数 */
  total: {
    type: Number,
    default: 0
  },
  /** 每页条数可选值，用户下拉选择 */
  pageSizes: {
    type: Array,
    default: () => [10, 20, 50, 100]
  },
  /** 布局：total, sizes, prev, pager, next, jumper */
  layout: {
    type: String,
    default: 'total, sizes, prev, pager, next, jumper'
  },
  /** 是否显示「共 xx 条」 */
  showTotal: {
    type: Boolean,
    default: true
  },
  small: {
    type: Boolean,
    default: false
  },
  background: {
    type: Boolean,
    default: true
  }
})

const emit = defineEmits(['size-change', 'current-change'])

const onSizeChange = (size) => {
  emit('size-change', size)
}

const onCurrentChange = (page) => {
  emit('current-change', page)
}
</script>

<style scoped>
.pagination-wrapper {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 16px;
  margin-top: 20px;
  padding: 8px 0;
  flex-wrap: wrap;
}

.pagination-total {
  color: #606266;
  font-size: 14px;
  margin-right: auto;
}

:deep(.el-pagination) {
  padding: 0;
}

:deep(.el-pagination__total) {
  margin-right: 8px;
}

:deep(.el-pagination__sizes) {
  margin-right: 8px;
}

@media (max-width: 768px) {
  .pagination-wrapper {
    justify-content: center;
  }
  .pagination-total {
    width: 100%;
    text-align: center;
    margin-right: 0;
    margin-bottom: 8px;
  }
}
</style>
