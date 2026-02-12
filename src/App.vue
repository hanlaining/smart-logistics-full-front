<template>
  <div id="app">
    <!-- 调试信息（生产环境可移除） -->
    <!-- <div v-if="showDebug" style="color: red; padding: 20px;">
      如果看到这个，说明 App.vue 加载了
    </div> -->

    <!-- 路由视图 -->
    <router-view v-slot="{ Component }">
      <transition name="fade" mode="out-in">
        <component :is="Component" />
      </transition>
    </router-view>
    
    <!-- 全局加载动画 -->
    <div v-if="loading" class="global-loading">
      <div class="loading-content">
        <div class="spinner">
          <div class="bounce1"></div>
          <div class="bounce2"></div>
          <div class="bounce3"></div>
        </div>
        <p>加载中...</p>
      </div>
    </div>
    
    <!-- 全局通知 -->
    <div class="global-notifications">
      <div v-for="(notification, index) in notifications" 
           :key="index"
           class="notification-item"
           :class="notification.type">
        <div class="notification-content">
          <el-icon v-if="notification.type === 'success'">
            <CircleCheck />
          </el-icon>
          <el-icon v-else-if="notification.type === 'warning'">
            <Warning />
          </el-icon>
          <el-icon v-else-if="notification.type === 'error'">
            <CircleClose />
          </el-icon>
          <el-icon v-else>
            <InfoFilled />
          </el-icon>
          <span>{{ notification.message }}</span>
        </div>
        <el-button type="primary" link :icon="Close" @click="removeNotification(index)" />
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, computed } from 'vue'
import { useStore } from 'vuex'
import { useRoute } from 'vue-router'
import { CircleCheck, Warning, CircleClose, InfoFilled, Close } from '@element-plus/icons-vue'
import webSocketService from '@/api/websocket'

const store = useStore()
const route = useRoute()
const loading = ref(false)
const notifications = ref([])

// 是否显示调试信息（根据环境变量）
const showDebug = computed(() => {
  return import.meta.env.MODE === 'development'
})

// 初始化WebSocket连接（实时推送，对接后端 TrackWebSocket：/websocket/track/{adminId}）
const initWebSocket = async () => {
  // 🎭 Mock 模式下跳过 WebSocket 连接
  const useMock = import.meta.env.VITE_USE_MOCK === 'true' || import.meta.env.VITE_USE_MOCK === true
  if (useMock) {
    if (import.meta.env.MODE === 'development') {
      console.info('[WebSocket] 🎭 Mock 模式已启用，跳过 WebSocket 连接。如需测试实时推送，请关闭 Mock 模式或配置后端 WebSocket 服务。')
    }
    return
  }
  
  try {
    const baseUrl = import.meta.env.VITE_WS_BASE_URL
    if (!baseUrl || typeof baseUrl !== 'string' || baseUrl.trim() === '') {
      if (import.meta.env.MODE === 'development') {
        console.info('[WebSocket] 未配置 VITE_WS_BASE_URL，实时推送不可用。对接后端后请在 .env 中配置，例如：ws://localhost:8081')
      }
      return
    }
    const adminId = store.getters.userInfo?.id ?? '1'
    let base = baseUrl.trim().replace(/\/$/, '')
    if (!/^wss?:\/\//i.test(base)) base = (base.startsWith('https') ? 'wss://' : 'ws://') + base.replace(/^https?:\/\//, '')
    const wsUrl = base + '/websocket/track/' + encodeURIComponent(adminId)
    await webSocketService.connect(wsUrl)
    
    // 订阅车辆位置更新
    webSocketService.on('vehicle_position', (data) => {
      // 处理车辆位置更新
      console.log('收到车辆位置更新:', data)
      store.dispatch('map/updateVehiclePosition', data)
    })
    
    // 订阅订单状态更新
    webSocketService.on('order_status', (data) => {
      // 处理订单状态更新
      console.log('收到订单状态更新:', data)
      store.dispatch('order/updateOrderStatus', data)
    })
    
    // 订阅系统通知
    webSocketService.on('system_notification', (data) => {
      showNotification(data.message, data.type || 'info')
    })
    
    // WebSocket连接状态变化
    webSocketService.on('connection_status', (status) => {
      if (status.connected) {
        showNotification('WebSocket连接成功', 'success')
      } else {
        showNotification(`WebSocket断开连接: ${status.reason || '未知原因'}`, 'error')
      }
    })
    
  } catch (error) {
    // 在开发环境下，如果连接失败且不是 Mock 模式，才显示错误
    if (!useMock) {
      console.error('WebSocket连接失败:', error)
      // 只在非静默模式下显示错误通知
      if (import.meta.env.MODE === 'development') {
        console.warn('[WebSocket] 连接失败，可能是后端服务未启动。如果使用 Mock 模式，请设置 VITE_USE_MOCK=true')
      }
    }
  }
}

// 显示通知
const showNotification = (message, type = 'info') => {
  notifications.value.push({
    message,
    type,
    timestamp: Date.now()
  })
  
  // 5秒后自动移除
  setTimeout(() => {
    if (notifications.value.length > 0) {
      notifications.value.shift()
    }
  }, 5000)
}

// 移除通知
const removeNotification = (index) => {
  notifications.value.splice(index, 1)
}

// 处理路由变化
const handleRouteChange = () => {
  // 可以在这里添加路由切换时的逻辑
  console.log('路由变化到:', route.path)
  
  // 如果是错误页面，显示调试信息
  if (['/404', '/403', '/500'].includes(route.path)) {
    showNotification(`访问了${route.meta?.title || '错误页面'}`, 'warning')
  }
  
  // 模拟页面加载状态
  loading.value = true
  setTimeout(() => {
    loading.value = false
  }, 300)
}

// 检查网络状态
const checkNetworkStatus = () => {
  if (navigator.onLine) {
    // 网络正常
    if (store.state.networkStatus === 'offline') {
      showNotification('网络已恢复', 'success')
      store.commit('SET_NETWORK_STATUS', 'online')
    }
  } else {
    // 网络断开
    showNotification('网络连接已断开', 'error')
    store.commit('SET_NETWORK_STATUS', 'offline')
  }
}

onMounted(() => {
  // 初始化WebSocket
  initWebSocket()
  
  // 监听网络状态
  checkNetworkStatus()
  window.addEventListener('online', checkNetworkStatus)
  window.addEventListener('offline', checkNetworkStatus)
  
  // 监听路由变化
  handleRouteChange()
  
  // 全局错误处理
  window.addEventListener('error', (event) => {
    console.error('全局错误:', event.error)
    showNotification(`发生错误: ${event.error.message || '未知错误'}`, 'error')
  })
  
  // 全局未处理的Promise rejection
  window.addEventListener('unhandledrejection', (event) => {
    console.error('未处理的Promise rejection:', event.reason)
    showNotification(`Promise错误: ${event.reason?.message || '未知错误'}`, 'error')
  })
  
  // 全局点击事件（用于调试）
  if (showDebug.value) {
    document.addEventListener('click', (event) => {
      console.log('点击事件:', {
        target: event.target,
        path: event.composedPath(),
        position: { x: event.clientX, y: event.clientY }
      })
    })
  }
})

onUnmounted(() => {
  // 断开WebSocket连接
  webSocketService.disconnect()
  
  // 移除事件监听
  window.removeEventListener('online', checkNetworkStatus)
  window.removeEventListener('offline', checkNetworkStatus)
  window.removeEventListener('error', () => {})
  window.removeEventListener('unhandledrejection', () => {})
  
  if (showDebug.value) {
    document.removeEventListener('click', () => {})
  }
})
</script>

<!-- 修复：添加 lang="scss" 属性 -->
<style lang="scss">
/* 
 * 注意：这里使用普通的 style 标签，不使用 scoped，因为这是全局样式
 * 这样所有的子组件都能继承这些样式
 */

/* 全局CSS变量 */
:root {
  --primary-color: #409eff;
  --success-color: #67c23a;
  --warning-color: #e6a23c;
  --danger-color: #f56c6c;
  --info-color: #909399;
  --background-color: #f5f7fa;
  --text-color: #303133;
  --border-color: #dcdfe6;
}

/* 全局重置样式 */
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

html, body {
  width: 100%;
  height: 100%;
  font-family: 'Helvetica Neue', Helvetica, 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', '微软雅黑', Arial, sans-serif;
  font-size: 14px;
  color: var(--text-color);
  background-color: var(--background-color);
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

#app {
  width: 100%;
  height: 100%;
  position: relative;
}

/* 全局滚动条样式 */
::-webkit-scrollbar {
  width: 8px;
  height: 8px;
}

::-webkit-scrollbar-track {
  background: #f1f1f1;
  border-radius: 4px;
}

// 注意：在 CSS 伪元素中不能使用嵌套 SCSS 语法，需要改成普通 CSS
::-webkit-scrollbar-thumb {
  background: #c1c1c1;
  border-radius: 4px;
}

::-webkit-scrollbar-thumb:hover {
  background: #a8a8a8;
}

/* 全局链接样式 */
a {
  color: var(--primary-color);
  text-decoration: none;
  transition: color 0.3s ease;
  
  &:hover {
    // 使用普通的颜色替代 color-mix，因为浏览器支持更好
    color: #337ecc; // primary-color 的深色版本
    text-decoration: underline;
  }
}

/* 全局按钮样式 */
button {
  cursor: pointer;
  transition: all 0.3s ease;
  
  &:disabled {
    cursor: not-allowed;
    opacity: 0.6;
  }
}

/* 全局输入框样式 */
input, textarea, select {
  font-family: inherit;
  font-size: inherit;
  outline: none;
  
  &:focus {
    border-color: var(--primary-color);
  }
}

/* 全局图片样式 */
img {
  max-width: 100%;
  height: auto;
  display: block;
}

/* 全局工具类 */
.text-center { text-align: center; }
.text-left { text-align: left; }
.text-right { text-align: right; }
.text-nowrap { white-space: nowrap; }
.text-truncate {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.flex { display: flex; }
.flex-center { display: flex; align-items: center; justify-content: center; }
.flex-between { display: flex; align-items: center; justify-content: space-between; }
.flex-column { display: flex; flex-direction: column; }

.full-width { width: 100%; }
.full-height { height: 100%; }

.pointer { cursor: pointer; }
.disabled { pointer-events: none; opacity: 0.6; }

/* 全局动画 */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

.slide-up-enter-active,
.slide-up-leave-active {
  transition: all 0.3s ease;
}

.slide-up-enter-from,
.slide-up-leave-to {
  transform: translateY(20px);
  opacity: 0;
}

/* 全局加载动画 */
.global-loading {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(255, 255, 255, 0.9);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;
  backdrop-filter: blur(2px);
  
  .loading-content {
    text-align: center;
    
    .spinner {
      width: 70px;
      height: 20px;
      margin: 0 auto;
      
      div {
        width: 18px;
        height: 18px;
        background-color: var(--primary-color);
        border-radius: 100%;
        display: inline-block;
        animation: bounce 1.4s infinite ease-in-out both;
      }
      
      .bounce1 {
        animation-delay: -0.32s;
      }
      
      .bounce2 {
        animation-delay: -0.16s;
      }
    }
    
    p {
      margin-top: 15px;
      color: #606266;
      font-size: 14px;
      font-weight: 500;
    }
  }
}

@keyframes bounce {
  0%, 80%, 100% {
    transform: scale(0);
  }
  40% {
    transform: scale(1.0);
  }
}

/* 全局通知 */
.global-notifications {
  position: fixed;
  top: 20px;
  right: 20px;
  z-index: 9998;
  
  .notification-item {
    width: 320px;
    margin-bottom: 10px;
    padding: 15px;
    border-radius: 8px;
    background: white;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
    display: flex;
    align-items: center;
    justify-content: space-between;
    animation: slideIn 0.3s ease;
    
    &.success {
      border-left: 4px solid var(--success-color);
      
      .el-icon {
        color: var(--success-color);
      }
    }
    
    &.warning {
      border-left: 4px solid var(--warning-color);
      
      .el-icon {
        color: var(--warning-color);
      }
    }
    
    &.error {
      border-left: 4px solid var(--danger-color);
      
      .el-icon {
        color: var(--danger-color);
      }
    }
    
    &.info {
      border-left: 4px solid var(--info-color);
      
      .el-icon {
        color: var(--info-color);
      }
    }
    
    .notification-content {
      display: flex;
      align-items: center;
      gap: 10px;
      flex: 1;
      
      .el-icon {
        font-size: 18px;
        flex-shrink: 0;
      }
      
      span {
        font-size: 14px;
        line-height: 1.4;
      }
    }
    
    .el-button {
      flex-shrink: 0;
      margin-left: 10px;
      padding: 0;
      width: 24px;
      height: 24px;
      
      .el-icon {
        font-size: 14px;
        color: #999;
      }
    }
  }
}

@keyframes slideIn {
  from {
    transform: translateX(100%);
    opacity: 0;
  }
  to {
    transform: translateX(0);
    opacity: 1;
  }
}

/* 全局响应式 */
@media (max-width: 768px) {
  .global-notifications {
    top: 10px;
    right: 10px;
    left: 10px;
    
    .notification-item {
      width: 100%;
      max-width: none;
    }
  }
}

/* 打印样式 */
@media print {
  .global-loading,
  .global-notifications {
    display: none !important;
  }
  
  body {
    background: white !important;
  }
}
</style>