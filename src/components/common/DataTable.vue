<template>
    <div class="data-table-container">
        <div v-if="showToolbar" class="table-toolbar">
            <div class="left-toolbar">
                <slot name="left-toolbar" />
            </div>
            <div class="right-toolbar">
                <slot name="right-toolbar" />
                <el-button v-if="showRefresh" :icon="Refresh" size="small" @click="$emit('refresh')" />
            </div>
        </div>

        <el-table v-loading="loading" :data="tableData" :border="border" :stripe="stripe" :size="size" :height="height"
            :max-height="maxHeight" :row-key="rowKey" @selection-change="handleSelectionChange"
            @sort-change="handleSortChange">
            <!-- 选择列 -->
            <el-table-column v-if="showSelection" type="selection" width="55" align="center" />

            <!-- 序号列 -->
            <el-table-column v-if="showIndex" type="index" :label="indexLabel" width="80" align="center" />

            <!-- 数据列 -->
            <template v-for="column in columns" :key="column.prop">
                <el-table-column :prop="column.prop" :label="column.label" :width="column.width"
                    :min-width="column.minWidth" :align="column.align || 'left'" :sortable="column.sortable"
                    :formatter="column.formatter">
                    <template #default="scope">
                        <slot v-if="column.slot" :name="column.slot" :row="scope.row" />
                        <template v-else>
                            {{ formatCellValue(scope.row[column.prop], column) }}
                        </template>
                    </template>
                </el-table-column>
            </template>

            <!-- 操作列 -->
            <el-table-column v-if="actions.length > 0" :label="actionLabel" :width="actionWidth" :fixed="actionFixed"
                align="center">
                <template #default="scope">
                    <div class="action-buttons">
                        <template v-for="action in actions" :key="action.name">
                            <el-button v-if="showAction(action, scope.row)" :type="action.type || 'primary'"
                                :size="action.size || 'small'" :icon="action.icon"
                                :disabled="action.disabled && action.disabled(scope.row)"
                                @click="handleAction(action.name, scope.row)">
                                {{ action.label }}
                            </el-button>
                        </template>
                    </div>
                </template>
            </el-table-column>
        </el-table>

        <!-- 分页 -->
        <div v-if="showPagination" class="table-pagination">
            <el-pagination v-model:current-page="currentPage" v-model:page-size="pageSize" :page-sizes="pageSizes"
                :layout="paginationLayout" :total="total" @size-change="handleSizeChange"
                @current-change="handleCurrentChange" />
        </div>
    </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { Refresh } from '@element-plus/icons-vue'

const props = defineProps({
    // 表格配置
    columns: {
        type: Array,
        required: true
    },
    tableData: {
        type: Array,
        default: () => []
    },
    loading: {
        type: Boolean,
        default: false
    },

    // 样式配置
    border: {
        type: Boolean,
        default: true
    },
    stripe: {
        type: Boolean,
        default: true
    },
    size: {
        type: String,
        default: 'default'
    },
    height: String,
    maxHeight: String,

    // 功能配置
    showToolbar: {
        type: Boolean,
        default: true
    },
    showRefresh: {
        type: Boolean,
        default: true
    },
    showSelection: {
        type: Boolean,
        default: false
    },
    showIndex: {
        type: Boolean,
        default: false
    },
    indexLabel: {
        type: String,
        default: '序号'
    },
    rowKey: {
        type: String,
        default: 'id'
    },

    // 操作列配置
    actions: {
        type: Array,
        default: () => []
    },
    actionLabel: {
        type: String,
        default: '操作'
    },
    actionWidth: {
        type: String,
        default: '180'
    },
    actionFixed: {
        type: String,
        default: 'right'
    },

    // 分页配置
    showPagination: {
        type: Boolean,
        default: true
    },
    total: {
        type: Number,
        default: 0
    },
    pageSizes: {
        type: Array,
        default: () => [10, 20, 50, 100]
    },
    paginationLayout: {
        type: String,
        default: 'total, sizes, prev, pager, next, jumper'
    }
})

const emit = defineEmits([
    'selection-change',
    'sort-change',
    'size-change',
    'current-change',
    'refresh',
    'action'
])

const currentPage = ref(1)
const pageSize = ref(props.pageSizes[0])

// 格式化单元格值
const formatCellValue = (value, column) => {
    if (typeof column.formatter === 'function') {
        return column.formatter(value)
    }

    if (value === null || value === undefined) {
        return '--'
    }

    return value
}

// 处理选择变化
const handleSelectionChange = (selection) => {
    emit('selection-change', selection)
}

// 处理排序变化
const handleSortChange = ({ prop, order }) => {
    emit('sort-change', { prop, order })
}

// 处理分页大小变化
const handleSizeChange = (size) => {
    pageSize.value = size
    emit('size-change', { page: currentPage.value, size })
}

// 处理当前页变化
const handleCurrentChange = (page) => {
    currentPage.value = page
    emit('current-change', { page, size: pageSize.value })
}

// 显示操作按钮
const showAction = (action, row) => {
    if (typeof action.show === 'function') {
        return action.show(row)
    }
    return action.show !== false
}

// 处理操作按钮点击
const handleAction = (actionName, row) => {
    emit('action', { action: actionName, row })
}
</script>

<style lang="scss" scoped>
.data-table-container {
    .table-toolbar {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 16px;

        .left-toolbar {
            display: flex;
            gap: 10px;
            align-items: center;
        }

        .right-toolbar {
            display: flex;
            gap: 10px;
            align-items: center;
        }
    }

    .action-buttons {
        display: flex;
        gap: 8px;
        flex-wrap: wrap;
        justify-content: center;

        .el-button {
            margin: 2px;
        }
    }

    .table-pagination {
        display: flex;
        justify-content: flex-end;
        margin-top: 16px;
        padding-top: 16px;
        border-top: 1px solid #ebeef5;
    }
}

:deep(.el-table) {
    .cell {
        word-break: break-word;
    }
}
</style>