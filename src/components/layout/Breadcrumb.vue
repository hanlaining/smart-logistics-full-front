<template>
  <div class="breadcrumb-container">
    <el-breadcrumb separator="/" class="breadcrumb">
      <el-breadcrumb-item :to="{ path: '/' }">
        <el-icon><House /></el-icon>
        首页
      </el-breadcrumb-item>
      
      <template v-for="(item, index) in breadcrumbList" :key="item.path">
        <el-breadcrumb-item
          v-if="item.meta?.title"
          :to="index < breadcrumbList.length - 1 ? item.path : undefined"
        >
          {{ item.meta.title }}
        </el-breadcrumb-item>
      </template>
    </el-breadcrumb>
    
    <!-- 快捷操作区域 -->
    <div v-if="quickActions.length > 0" class="quick-actions">
      <el-button-group>
        <el-button
          v-for="action in quickActions"
          :key="action.name"
          :type="action.type || 'default'"
          :icon="action.icon"
          size="small"
          @click="action.handler"
        >
          {{ action.label }}
        </el-button>
      </el-button-group>
    </div>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useRoute } from 'vue-router'
import { House, Refresh, Plus, Download, Upload } from '@element-plus/icons-vue'

const route = useRoute()

// 计算面包屑列表
const breadcrumbList = computed(() => {
  return route.matched.filter(item => item.meta?.title && !item.meta.hidden)
})

// 快捷操作（根据当前路由动态显示）
const quickActions = computed(() => {
  const path = route.path
  const actions = []
  
  // 根据不同的路由显示不同的快捷操作
  if (path.includes('/order/list')) {
    actions.push(
      {
        name: 'refresh',
        label: '刷新',
        icon: Refresh,
        type: 'primary',
        handler: () => handleRefresh()
      },
      {
        name: 'create',
        label: '新建订单',
        icon: Plus,
        type: 'success',
        handler: () => handleCreateOrder()
      },
      {
        name: 'export',
        label: '导出',
        icon: Download,
        handler: () => handleExport()
      }
    )
  } else if (path.includes('/dispatch')) {
    actions.push(
      {
        name: 'refresh',
        label: '刷新',
        icon: Refresh,
        type: 'primary',
        handler: () => handleRefresh()
      },
      {
        name: 'optimize',
        label: '智能优化',
        icon: 'MagicStick',
        handler: () => handleOptimize()
      }
    )
  } else if (path.includes('/dashboard')) {
    actions.push(
      {
        name: 'refresh',
        label: '刷新数据',
        icon: Refresh,
        type: 'primary',
        handler: () => handleRefresh()
      },
      {
        name: 'export',
        label: '导出报表',
        icon: Download,
        handler: () => handleExportReport()
      }
    )
  }
  
  return actions
})

// 处理方法
const handleRefresh = () => {
  console.log('刷新页面')
  // 触发刷新事件
  emit('refresh')
}

const handleCreateOrder = () => {
  console.log('创建订单')
  // 跳转到创建订单页面
}

const handleExport = () => {
  console.log('导出数据')
}

const handleOptimize = () => {
  console.log('智能优化')
}

const handleExportReport = () => {
  console.log('导出报表')
}

// 定义事件
const emit = defineEmits(['refresh'])

// 暴露方法给父组件
defineExpose({
  refresh: handleRefresh
})
</script>

<style lang="scss" scoped>
.breadcrumb-container {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 10px;
  
  .breadcrumb {
    flex: 1;
    min-width: 200px;
    
    :deep(.el-breadcrumb__inner) {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      
      &.is-link {
        color: #606266;
        font-weight: normal;
        
        &:hover {
          color: #409EFF;
        }
      }
    }
    
    :deep(.el-breadcrumb__item:last-child) {
      .el-breadcrumb__inner {
        color: #303133;
        font-weight: bold;
        
        &:hover {
          color: #303133;
          cursor: default;
        }
      }
    }
  }
  
  .quick-actions {
    .el-button-group {
      .el-button {
        border-radius: 4px;
        margin-left: 0;
        
        &:first-child {
          border-top-left-radius: 4px;
          border-bottom-left-radius: 4px;
        }
        
        &:last-child {
          border-top-right-radius: 4px;
          border-bottom-right-radius: 4px;
        }
      }
    }
  }
}

@media (max-width: 768px) {
  .breadcrumb-container {
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
    
    .quick-actions {
      width: 100%;
      
      .el-button-group {
        width: 100%;
        
        .el-button {
          flex: 1;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
      }
    }
  }
}
</style>