<!-- src/components/layout/Sidebar.vue -->
<template>
  <div class="sidebar-container" :class="{ collapsed: isCollapsed }">
    <!-- 折叠/展开按钮 -->
    <div class="sidebar-toggle" @click="toggleCollapse">
      <span class="toggle-icon">{{ isCollapsed ? '▶' : '◀' }}</span>
    </div>
    
    <!-- 菜单区域 -->
    <el-scrollbar class="sidebar-scrollbar">
      <el-menu
        :default-active="activeMenu"
        :collapse="isCollapsed"
        :unique-opened="false"
        :collapse-transition="false"
        mode="vertical"
        @select="handleMenuSelect"
      >
        <!-- 仪表盘（可视化大屏已迁移至 smart-logistics-dashboard 独立项目，菜单不展示入口，代码保留） -->
        <el-menu-item index="/dashboard">
          <span class="menu-icon">📊</span>
          <template #title>数据大屏</template>
        </el-menu-item>
        
        <!-- 订单管理（新建订单在列表页按钮弹窗中完成，不再单独子菜单） -->
        <el-sub-menu index="order">
          <template #title>
            <span class="menu-icon">📋</span>
            <span>订单管理</span>
          </template>
          <el-menu-item index="/order/list">订单列表</el-menu-item>
          <el-menu-item index="/order/statistics">订单统计</el-menu-item>
          <el-menu-item index="/report">数据报表</el-menu-item>
        </el-sub-menu>
        
        <!-- 配送调度 -->
        <el-menu-item index="/dispatch">
          <span class="menu-icon">🚚</span>
          <template #title>配送调度</template>
        </el-menu-item>
        
        <!-- 物流地图 -->
        <el-sub-menu index="map">
          <template #title>
            <span class="menu-icon">🗺️</span>
            <span>物流地图</span>
          </template>
          <el-menu-item index="/map/track">轨迹追踪</el-menu-item>
          <el-menu-item index="/map/distribution">车辆分布</el-menu-item>
          <el-menu-item index="/map/heatmap">热力图</el-menu-item>
        </el-sub-menu>
        
        <!-- 车辆管理 -->
        <el-sub-menu index="vehicle">
          <template #title>
            <span class="menu-icon">🚛</span>
            <span>车辆管理</span>
          </template>
          <el-menu-item index="/vehicle/list">车辆列表</el-menu-item>
          <el-menu-item index="/vehicle/monitor">实时监控</el-menu-item>
          <el-menu-item index="/vehicle/maintenance">维保记录</el-menu-item>
        </el-sub-menu>
        
        <!-- 仓库管理 -->
        <el-sub-menu index="warehouse">
          <template #title>
            <span class="menu-icon">🏭</span>
            <span>仓库管理</span>
          </template>
          <el-menu-item index="/warehouse/list">仓库列表</el-menu-item>
          <el-menu-item index="/warehouse/inventory">库存管理</el-menu-item>
          <el-menu-item index="/warehouse/in-out">出入库记录</el-menu-item>
        </el-sub-menu>
        
        <!-- 系统监控 -->
        <el-menu-item index="/monitor">
          <span class="menu-icon">👁️</span>
          <template #title>系统监控</template>
        </el-menu-item>
        
        <!-- 系统管理 -->
        <el-sub-menu index="system">
          <template #title>
            <span class="menu-icon">⚙️</span>
            <span>系统管理</span>
          </template>
          <el-menu-item index="/system/user">用户管理</el-menu-item>
          <el-menu-item index="/system/role">角色管理</el-menu-item>
          <el-menu-item index="/system/menu">菜单管理</el-menu-item>
          <el-menu-item index="/system/log">操作日志</el-menu-item>
          <el-menu-item index="/system/config">系统配置</el-menu-item>
        </el-sub-menu>
        
        <!-- 分隔线 -->
        <div class="menu-divider"></div>
        
        <!-- 个人中心 -->
        <el-menu-item index="/profile">
          <span class="menu-icon">👤</span>
          <template #title>个人中心</template>
        </el-menu-item>
      </el-menu>
    </el-scrollbar>
    
    <!-- 底部信息 -->
    <div class="sidebar-footer">
      <div class="footer-info">
        <div class="system-name">智能物流系统</div>
        <div class="system-version">v1.0.0</div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useStore } from 'vuex'

const router = useRouter()
const route = useRoute()
const store = useStore()

// 响应式数据
const isCollapsed = ref(false)

// 计算属性
const activeMenu = computed(() => {
  const { path } = route
  return path
})

// 切换折叠状态
const toggleCollapse = () => {
  isCollapsed.value = !isCollapsed.value
  if (store?.state?.app) {
    store.commit('app/TOGGLE_SIDEBAR', isCollapsed.value)
  }
}

// 处理菜单选择
const handleMenuSelect = (index) => {
  router.push(index)
}
</script>

<style lang="scss" scoped>
.sidebar-container {
  /* 固定在左侧，顶部紧贴 Header 底部 */
  position: fixed;
  top: 56px; /* 与 Header 高度保持一致 */
  left: 0;
  bottom: 0;
  background: linear-gradient(180deg, #1a237e 0%, #283593 100%);
  color: white;
  transition: width 0.3s;
  display: flex;
  flex-direction: column;
  z-index: 900;
  
  &:not(.collapsed) {
    width: 220px;
  }
  
  &.collapsed {
    width: 64px;
  }
}

.sidebar-toggle {
  height: 56px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  background: rgba(255, 255, 255, 0.1);
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
  transition: all 0.3s;
  
  &:hover {
    background: rgba(255, 255, 255, 0.2);
  }
  
  .toggle-icon {
    color: white;
    font-size: 16px;
  }
}

.sidebar-scrollbar {
  flex: 1;
  overflow: hidden;
  
  :deep(.el-scrollbar__wrap) {
    overflow-x: hidden;
  }
}

:deep(.el-menu) {
  background: transparent;
  border-right: none;
  
  &.el-menu--vertical:not(.el-menu--collapse) {
    width: 220px;
  }
  
  &.el-menu--collapse {
    width: 64px;
  }
  
  .el-menu-item,
  .el-sub-menu__title {
    color: rgba(255, 255, 255, 0.9);
    height: 56px;
    line-height: 56px;
    
    &:hover {
      background: rgba(255, 255, 255, 0.1);
    }
    
    &.is-active {
      background: rgba(255, 255, 255, 0.15);
      color: white;
      font-weight: bold;
      
      &::after {
        content: '';
        position: absolute;
        right: 0;
        top: 0;
        bottom: 0;
        width: 4px;
        background: white;
      }
    }
    
    .menu-icon {
      font-size: 18px;
      margin-right: 10px;
      width: 24px;
      text-align: center;
    }
  }
  
  .el-sub-menu {
    .el-menu {
      background: rgba(0, 0, 0, 0.2);
      
      .el-menu-item {
        padding-left: 50px !important;
        min-width: 200px;
        
        &.is-active {
          background: rgba(255, 255, 255, 0.1);
        }
      }
    }
  }
}

.menu-divider {
  height: 1px;
  background: rgba(255, 255, 255, 0.1);
  margin: 10px 20px;
}

.sidebar-footer {
  padding: 16px;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
  background: rgba(0, 0, 0, 0.2);
  
  .footer-info {
    text-align: center;
    
    .system-name {
      font-size: 12px;
      font-weight: bold;
      color: white;
      margin-bottom: 4px;
    }
    
    .system-version {
      font-size: 10px;
      color: rgba(255, 255, 255, 0.6);
    }
  }
}

// 折叠状态下的样式调整
.sidebar-container.collapsed {
  .sidebar-footer {
    .footer-info {
      .system-name {
        writing-mode: vertical-rl;
        text-orientation: mixed;
        margin: 0 auto;
      }
      
      .system-version {
        display: none;
      }
    }
  }
  
  .menu-icon {
    margin-right: 0 !important;
  }
}
</style>