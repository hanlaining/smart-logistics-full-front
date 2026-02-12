<template>
  <div class="error-404">
    <!-- 背景装饰 -->
    <div class="decorations">
      <div class="grid-line horizontal"></div>
      <div class="grid-line vertical"></div>
      <div class="floating-element element-1">
        <i class="el-icon-truck"></i>
      </div>
      <div class="floating-element element-2">
        <i class="el-icon-map-location"></i>
      </div>
      <div class="floating-element element-3">
        <i class="el-icon-ship"></i>
      </div>
      <div class="floating-element element-4">
        <i class="el-icon-box"></i>
      </div>
    </div>

    <div class="error-content">
      <!-- 404数字 -->
      <div class="error-number">
        <div class="digit-container">
          <div class="digit">4</div>
          <div class="zero">
            <div class="zero-outer">0</div>
            <div class="zero-inner"></div>
          </div>
          <div class="digit">4</div>
        </div>
      </div>

      <!-- 错误信息 -->
      <div class="error-message">
        <h1 class="title">页面未找到</h1>
        <p class="description">
          抱歉，您要查找的页面不存在或已被移动。<br>
          请检查URL是否正确，或使用下面的功能继续浏览。
        </p>
      </div>

      <!-- 搜索区域 -->
      <div class="search-section">
        <el-input
          v-model="searchQuery"
          placeholder="搜索物流订单、配送车辆或地址..."
          size="large"
          class="search-input"
          @keyup.enter="handleSearch"
        >
          <template #prefix>
            <el-icon class="el-icon-search" />
          </template>
        </el-input>
        <el-button
          type="primary"
          size="large"
          class="search-btn"
          @click="handleSearch"
        >
          <i class="el-icon-search"></i>
          搜索
        </el-button>
      </div>

      <!-- 状态信息 -->
      <div class="status-info">
        <div class="status-item">
          <el-icon class="status-icon">
            <i class="el-icon-time"></i>
          </el-icon>
          <div class="status-content">
            <span class="status-label">错误时间</span>
            <span class="status-value">{{ currentTime }}</span>
          </div>
        </div>
        <div class="status-item">
          <el-icon class="status-icon">
            <i class="el-icon-document"></i>
          </el-icon>
          <div class="status-content">
            <span class="status-label">错误代码</span>
            <span class="status-value">404</span>
          </div>
        </div>
        <div class="status-item">
          <el-icon class="status-icon">
            <i class="el-icon-monitor"></i>
          </el-icon>
          <div class="status-content">
            <span class="status-label">应用状态</span>
            <span class="status-badge normal">运行正常</span>
          </div>
        </div>
      </div>

      <!-- 导航卡片 -->
      <div class="navigation-cards">
        <h3 class="navigation-title">
          <i class="el-icon-guide"></i>
          常用功能导航
        </h3>
        <div class="cards-grid">
          <div class="nav-card" @click="goToDashboard">
            <div class="card-icon dashboad-icon">
              <i class="el-icon-data-analysis"></i>
            </div>
            <h4>数据大屏</h4>
            <p>查看物流数据可视化</p>
          </div>
          
          <div class="nav-card" @click="goToOrders">
            <div class="card-icon orders-icon">
              <i class="el-icon-document"></i>
            </div>
            <h4>订单管理</h4>
            <p>管理所有物流订单</p>
          </div>
          
          <div class="nav-card" @click="goToMap">
            <div class="card-icon map-icon">
              <i class="el-icon-map-location"></i>
            </div>
            <h4>物流地图</h4>
            <p>查看车辆实时位置</p>
          </div>
          
          <div class="nav-card" @click="goToDispatch">
            <div class="card-icon dispatch-icon">
              <i class="el-icon-sort"></i>
            </div>
            <h4>配送调度</h4>
            <p>智能调度配送任务</p>
          </div>
          
          <div class="nav-card" @click="goToMonitor">
            <div class="card-icon monitor-icon">
              <i class="el-icon-monitor"></i>
            </div>
            <h4>系统监控</h4>
            <p>监控系统运行状态</p>
          </div>
          
          <div class="nav-card" @click="goToProfile">
            <div class="card-icon profile-icon">
              <i class="el-icon-user"></i>
            </div>
            <h4>个人中心</h4>
            <p>查看账户信息</p>
          </div>
        </div>
      </div>

      <!-- 操作按钮 -->
      <div class="action-buttons">
        <el-button
          type="primary"
          size="large"
          @click="goHome"
          class="action-btn primary-btn"
        >
          <i class="el-icon-house"></i>
          返回首页
        </el-button>
        
        <el-button
          size="large"
          @click="goBack"
          class="action-btn secondary-btn"
        >
          <i class="el-icon-back"></i>
          返回上一页
        </el-button>
        
        <el-button
          size="large"
          @click="refreshPage"
          class="action-btn tertiary-btn"
        >
          <i class="el-icon-refresh"></i>
          刷新页面
        </el-button>
        
        <el-button
          type="primary"
          link
          @click="reportProblem"
          class="action-btn report-btn"
        >
          <i class="el-icon-warning-outline"></i>
          报告问题
        </el-button>
      </div>

      <!-- 技术支持 -->
      <div class="support-section">
        <p class="support-text">
          如果问题持续存在，请
          <el-link type="primary" :underline="false" @click="contactSupport">
            联系技术支持
          </el-link>
          <el-link type="primary" :underline="false" @click="viewDocument" class="document-link">
            查看文档
          </el-link>
        </p>
      </div>

      <!-- 物流统计 -->
      <div class="logistics-stats">
        <div class="stats-header">
          <h4><i class="el-icon-data-line"></i> 实时物流数据</h4>
          <el-button type="primary" link size="small" @click="refreshStats">
            <i class="el-icon-refresh"></i>
            更新
          </el-button>
        </div>
        <div class="stats-grid">
          <div class="stat-item">
            <span class="stat-label">在线车辆</span>
            <span class="stat-value">{{ stats.onlineVehicles }}</span>
          </div>
          <div class="stat-item">
            <span class="stat-label">配送中订单</span>
            <span class="stat-value">{{ stats.activeOrders }}</span>
          </div>
          <div class="stat-item">
            <span class="stat-label">今日完成</span>
            <span class="stat-value">{{ stats.completedToday }}</span>
          </div>
          <div class="stat-item">
            <span class="stat-label">准时率</span>
            <span class="stat-value">{{ stats.onTimeRate }}%</span>
          </div>
        </div>
      </div>
    </div>

    <!-- 页脚 -->
    <div class="error-footer">
      <p class="footer-text">
        智能物流配送管理系统 &copy; {{ currentYear }} 
        <span class="footer-divider">|</span>
        版本：{{ appVersion }}
        <span class="footer-divider">|</span>
        请求ID：{{ requestId }}
      </p>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'

const router = useRouter()

// 数据定义
const searchQuery = ref('')
const currentTime = ref('')
const currentYear = ref(new Date().getFullYear())
const appVersion = ref('v1.0.0')
const requestId = ref(generateRequestId())
const stats = ref({
  onlineVehicles: 24,
  activeOrders: 156,
  completedToday: 1284,
  onTimeRate: 96.7
})

// 生成请求ID
function generateRequestId() {
  return 'REQ-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9).toUpperCase()
}

// 更新时间
function updateTime() {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  const hour = String(now.getHours()).padStart(2, '0')
  const minute = String(now.getMinutes()).padStart(2, '0')
  const second = String(now.getSeconds()).padStart(2, '0')
  currentTime.value = `${year}-${month}-${day} ${hour}:${minute}:${second}`
}

// 处理搜索
function handleSearch() {
  if (searchQuery.value.trim()) {
    console.log('🔍 [404页面] 搜索按钮被点击，搜索内容:', searchQuery.value)
    ElMessage.info(`搜索: "${searchQuery.value}"`)
    searchQuery.value = ''
  } else {
    console.log('🔍 [404页面] 搜索按钮被点击，但搜索框为空')
  }
}

// 导航函数
function goHome() {
  const targetPath = '/'
  const targetName = '首页'
  console.log('🏠 [404页面] 返回首页按钮被点击')
  console.log('📋 跳转信息:', {
    当前页面: '404错误页面',
    目标页面: targetName,
    目标路径: targetPath,
    当前路径: window.location.pathname,
    路由状态: router.currentRoute.value,
    历史记录长度: window.history.length
  })
  console.log(`🔄 即将跳转到: ${targetName} (${targetPath})`)
  router.push(targetPath)
}

function goBack() {
  console.log('⬅️ [404页面] 返回上一页按钮被点击')
  console.log('📋 跳转信息:', {
    当前页面: '404错误页面',
    目标: '浏览器历史记录的上一页',
    当前路径: window.location.pathname,
    历史记录长度: window.history.length
  })
  
  if (window.history.length > 1) {
    console.log('🔄 执行 router.back() 返回上一页')
    router.back()
  } else {
    console.log('⚠️ 没有历史记录，改为跳转到首页')
    goHome()
  }
}

function refreshPage() {
  console.log('🔄 [404页面] 刷新页面按钮被点击')
  console.log('📋 刷新信息:', {
    当前页面: '404错误页面',
    操作: '页面刷新',
    当前URL: window.location.href,
    完整路径: window.location.pathname + window.location.search + window.location.hash
  })
  console.log('🔄 正在刷新当前页面...')
  window.location.reload()
}

function goToDashboard() {
  const targetPath = '/dashboard'
  const targetName = '数据大屏'
  console.log('📊 [404页面] 前往数据大屏按钮被点击')
  console.log('📋 跳转信息:', {
    当前页面: '404错误页面',
    目标页面: targetName,
    目标路径: targetPath,
    页面描述: '查看物流数据可视化大屏',
    路由跳转方式: 'router.push'
  })
  console.log(`🔄 即将跳转到: ${targetName} (${targetPath})`)
  router.push(targetPath)
}

function goToOrders() {
  const targetPath = '/order'
  const targetName = '订单管理'
  console.log('📦 [404页面] 前往订单管理按钮被点击')
  console.log('📋 跳转信息:', {
    当前页面: '404错误页面',
    目标页面: targetName,
    目标路径: targetPath,
    页面描述: '管理所有物流订单',
    路由跳转方式: 'router.push'
  })
  console.log(`🔄 即将跳转到: ${targetName} (${targetPath})`)
  router.push(targetPath)
}

function goToMap() {
  const targetPath = '/map'
  const targetName = '物流地图'
  console.log('🗺️ [404页面] 前往物流地图按钮被点击')
  console.log('📋 跳转信息:', {
    当前页面: '404错误页面',
    目标页面: targetName,
    目标路径: targetPath,
    页面描述: '查看车辆实时位置和轨迹',
    路由跳转方式: 'router.push'
  })
  console.log(`🔄 即将跳转到: ${targetName} (${targetPath})`)
  router.push(targetPath)
}

function goToDispatch() {
  const targetPath = '/dispatch'
  const targetName = '配送调度'
  console.log('🚚 [404页面] 前往配送调度按钮被点击')
  console.log('📋 跳转信息:', {
    当前页面: '404错误页面',
    目标页面: targetName,
    目标路径: targetPath,
    页面描述: '智能调度配送任务',
    路由跳转方式: 'router.push'
  })
  console.log(`🔄 即将跳转到: ${targetName} (${targetPath})`)
  router.push(targetPath)
}

function goToMonitor() {
  const targetPath = '/monitor'
  const targetName = '系统监控'
  console.log('🖥️ [404页面] 前往系统监控按钮被点击')
  console.log('📋 跳转信息:', {
    当前页面: '404错误页面',
    目标页面: targetName,
    目标路径: targetPath,
    页面描述: '监控系统运行状态和日志',
    路由跳转方式: 'router.push'
  })
  console.log(`🔄 即将跳转到: ${targetName} (${targetPath})`)
  router.push(targetPath)
}

function goToProfile() {
  const targetPath = '/profile'
  const targetName = '个人中心'
  console.log('👤 [404页面] 前往个人中心按钮被点击')
  console.log('📋 跳转信息:', {
    当前页面: '404错误页面',
    目标页面: targetName,
    目标路径: targetPath,
    页面描述: '查看和管理账户信息',
    路由跳转方式: 'router.push'
  })
  console.log(`🔄 即将跳转到: ${targetName} (${targetPath})`)
  router.push(targetPath)
}

function refreshStats() {
  console.log('📈 [404页面] 刷新统计数据按钮被点击')
  console.log('🔄 更新前统计数据:', JSON.parse(JSON.stringify(stats.value)))
  
  // 模拟更新数据
  stats.value.onlineVehicles = Math.floor(Math.random() * 10) + 20
  stats.value.activeOrders = Math.floor(Math.random() * 50) + 140
  stats.value.completedToday += Math.floor(Math.random() * 100)
  stats.value.onTimeRate = Math.random() > 0.5 ? 97.2 : 96.5
  
  console.log('✅ 更新后统计数据:', JSON.parse(JSON.stringify(stats.value)))
  ElMessage.success('统计数据已更新')
}

function reportProblem() {
  console.log('⚠️ [404页面] 报告问题按钮被点击')
  console.log('📝 错误信息:', {
    path: window.location.pathname,
    time: currentTime.value,
    requestId: requestId.value,
    userAgent: navigator.userAgent
  })
  
  ElMessage.warning({
    message: '问题已提交，技术支持团队将尽快处理',
    duration: 3000
  })
}

function contactSupport() {
  console.log('📞 [404页面] 联系技术支持按钮被点击')
  console.log('📞 技术支持信息:', {
    hotline: '400-1234-5678',
    hours: '9:00-18:00'
  })
  
  ElMessage.info('技术支持热线：400-1234-5678（工作时间：9:00-18:00）')
}

function viewDocument() {
  console.log('📚 [404页面] 查看文档按钮被点击')
  console.log('🌐 打开文档链接: https://docs.logistics.example.com')
  window.open('https://docs.logistics.example.com', '_blank')
}

// 生命周期
onMounted(() => {
  console.log('✅ [404页面] 组件已挂载')
  console.log('📊 页面参数:', {
    route: router.currentRoute.value,
    query: router.currentRoute.value.query,
    params: router.currentRoute.value.params
  })
  
  updateTime()
  // 每秒更新时间
  setInterval(updateTime, 1000)
  
  console.log('⏰ 时间更新定时器已启动')
})
</script>

<style scoped lang="scss">
.error-404 {
  min-height: 100vh;
  background: linear-gradient(135deg, #0c1b33 0%, #1c3b5e 50%, #2d527f 100%);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 40px 20px;
  color: white;
  position: relative;
  overflow: hidden;
  font-family: 'Helvetica Neue', Helvetica, 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', '微软雅黑', Arial, sans-serif;
}

// 背景装饰
.decorations {
  position: absolute;
  width: 100%;
  height: 100%;
  pointer-events: none;
}

.grid-line {
  position: absolute;
  background: rgba(255, 255, 255, 0.05);
}

.grid-line.horizontal {
  top: 50%;
  left: 0;
  right: 0;
  height: 1px;
  transform: translateY(-50%);
}

.grid-line.vertical {
  left: 50%;
  top: 0;
  bottom: 0;
  width: 1px;
  transform: translateX(-50%);
}

.floating-element {
  position: absolute;
  width: 60px;
  height: 60px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
  color: rgba(255, 255, 255, 0.8);
  animation: float 15s infinite ease-in-out;
}

.floating-element.element-1 {
  top: 20%;
  left: 10%;
  animation-delay: 0s;
}

.floating-element.element-2 {
  top: 70%;
  right: 15%;
  animation-delay: -5s;
  animation-duration: 18s;
}

.floating-element.element-3 {
  bottom: 30%;
  left: 20%;
  animation-delay: -10s;
  animation-duration: 20s;
}

.floating-element.element-4 {
  top: 40%;
  right: 20%;
  animation-delay: -7s;
  animation-duration: 16s;
}

@keyframes float {
  0%, 100% {
    transform: translateY(0) rotate(0deg);
  }
  33% {
    transform: translateY(-20px) rotate(120deg);
  }
  66% {
    transform: translateY(10px) rotate(240deg);
  }
}

// 主内容区域
.error-content {
  max-width: 1200px;
  width: 100%;
  z-index: 1;
  text-align: center;
}

// 404数字
.error-number {
  margin-bottom: 40px;
}

.digit-container {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 40px;
}

.digit {
  font-size: 200px;
  font-weight: 900;
  color: #fff;
  text-shadow: 
    0 0 30px rgba(64, 158, 255, 0.8),
    0 0 60px rgba(64, 158, 255, 0.4);
  animation: digitGlow 2s infinite alternate;
}

@keyframes digitGlow {
  from {
    text-shadow: 
      0 0 20px rgba(64, 158, 255, 0.6),
      0 0 40px rgba(64, 158, 255, 0.3);
  }
  to {
    text-shadow: 
      0 0 30px rgba(64, 158, 255, 0.8),
      0 0 60px rgba(64, 158, 255, 0.4),
      0 0 90px rgba(64, 158, 255, 0.2);
  }
}

.zero {
  position: relative;
  width: 180px;
  height: 180px;
}

.zero-outer {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  font-size: 180px;
  font-weight: 900;
  color: transparent;
  -webkit-text-stroke: 3px #fff;
  text-shadow: 0 0 30px rgba(64, 158, 255, 0.8);
}

.zero-inner {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 120px;
  height: 120px;
  border: 3px solid rgba(255, 255, 255, 0.8);
  border-radius: 50%;
  box-shadow: 0 0 30px rgba(64, 158, 255, 0.6);
  animation: zeroPulse 2s infinite;
}

@keyframes zeroPulse {
  0%, 100% {
    transform: translate(-50%, -50%) scale(1);
    opacity: 0.8;
  }
  50% {
    transform: translate(-50%, -50%) scale(1.1);
    opacity: 1;
  }
}

// 错误信息
.error-message {
  margin-bottom: 40px;
}

.title {
  font-size: 36px;
  font-weight: 600;
  margin-bottom: 16px;
  color: #fff;
}

.description {
  font-size: 18px;
  line-height: 1.6;
  color: rgba(255, 255, 255, 0.85);
  max-width: 600px;
  margin: 0 auto;
}

// 搜索区域
.search-section {
  display: flex;
  gap: 16px;
  justify-content: center;
  margin-bottom: 40px;
  max-width: 600px;
  margin-left: auto;
  margin-right: auto;
}

.search-input {
  flex: 1;
  max-width: 400px;
  
  :deep(.el-input__wrapper) {
    background: rgba(255, 255, 255, 0.1);
    border: 1px solid rgba(255, 255, 255, 0.2);
    border-radius: 12px;
    
    &.is-focus {
      border-color: #409EFF;
      box-shadow: 0 0 0 2px rgba(64, 158, 255, 0.1);
    }
    
    .el-input__inner {
      color: white;
      
      &::placeholder {
        color: rgba(255, 255, 255, 0.6);
      }
    }
  }
}

.search-btn {
  background: linear-gradient(135deg, #409EFF 0%, #337ecc 100%);
  border: none;
  border-radius: 12px;
  padding: 0 32px;
  font-weight: 600;
  transition: all 0.3s ease;
  
  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 8px 20px rgba(64, 158, 255, 0.3);
  }
}

// 状态信息
.status-info {
  display: flex;
  justify-content: center;
  gap: 40px;
  margin-bottom: 50px;
  flex-wrap: wrap;
}

.status-item {
  display: flex;
  align-items: center;
  gap: 16px;
  background: rgba(255, 255, 255, 0.1);
  padding: 16px 24px;
  border-radius: 12px;
  min-width: 200px;
}

.status-icon {
  font-size: 24px;
  color: #409EFF;
}

.status-content {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.status-label {
  font-size: 14px;
  color: rgba(255, 255, 255, 0.7);
}

.status-value {
  font-size: 18px;
  font-weight: 600;
  color: #fff;
}

.status-badge.normal {
  background: rgba(103, 194, 58, 0.2);
  color: #67C23A;
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 14px;
  font-weight: 500;
}

// 导航卡片
.navigation-cards {
  margin-bottom: 50px;
}

.navigation-title {
  font-size: 20px;
  font-weight: 600;
  margin-bottom: 30px;
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
}

.cards-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 20px;
  max-width: 1000px;
  margin: 0 auto;
}

.nav-card {
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 12px;
  padding: 24px;
  text-align: center;
  cursor: pointer;
  transition: all 0.3s ease;
  
  &:hover {
    background: rgba(255, 255, 255, 0.1);
    transform: translateY(-5px);
    border-color: #409EFF;
    
    .card-icon {
      transform: scale(1.1);
    }
  }
}

.card-icon {
  width: 60px;
  height: 60px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 28px;
  margin: 0 auto 16px;
  transition: transform 0.3s ease;
}

.dashboad-icon { background: rgba(64, 158, 255, 0.2); color: #409EFF; }
.orders-icon { background: rgba(103, 194, 58, 0.2); color: #67C23A; }
.map-icon { background: rgba(230, 162, 60, 0.2); color: #E6A23C; }
.dispatch-icon { background: rgba(144, 147, 153, 0.2); color: #909399; }
.monitor-icon { background: rgba(245, 108, 108, 0.2); color: #F56C6C; }
.profile-icon { background: rgba(153, 107, 245, 0.2); color: #996BF5; }

.nav-card h4 {
  font-size: 16px;
  font-weight: 600;
  margin-bottom: 8px;
  color: #fff;
}

.nav-card p {
  font-size: 13px;
  color: rgba(255, 255, 255, 0.7);
  line-height: 1.4;
}

// 操作按钮
.action-buttons {
  display: flex;
  justify-content: center;
  gap: 16px;
  margin-bottom: 40px;
  flex-wrap: wrap;
}

.action-btn {
  min-width: 140px;
  border-radius: 12px;
  font-weight: 600;
  transition: all 0.3s ease;
}

.primary-btn {
  background: linear-gradient(135deg, #409EFF 0%, #337ecc 100%);
  border: none;
  
  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 8px 20px rgba(64, 158, 255, 0.3);
  }
}

.secondary-btn {
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.3);
  color: white;
  
  &:hover {
    background: rgba(255, 255, 255, 0.2);
    border-color: white;
    transform: translateY(-2px);
  }
}

.tertiary-btn {
  background: transparent;
  border: 1px solid #409EFF;
  color: #409EFF;
  
  &:hover {
    background: rgba(64, 158, 255, 0.1);
    transform: translateY(-2px);
  }
}

.report-btn {
  color: rgba(255, 255, 255, 0.7);
  
  &:hover {
    color: #409EFF;
  }
}

// 技术支持
.support-section {
  margin-bottom: 40px;
}

.support-text {
  color: rgba(255, 255, 255, 0.7);
  font-size: 14px;
  
  .document-link {
    margin-left: 20px;
  }
}

// 物流统计
.logistics-stats {
  background: rgba(255, 255, 255, 0.05);
  border-radius: 16px;
  padding: 24px;
  max-width: 800px;
  margin: 0 auto 40px;
}

.stats-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
  
  h4 {
    font-size: 16px;
    font-weight: 600;
    color: #fff;
    display: flex;
    align-items: center;
    gap: 10px;
    margin: 0;
  }
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 20px;
}

.stat-item {
  text-align: center;
  padding: 16px;
  background: rgba(255, 255, 255, 0.03);
  border-radius: 12px;
  
  &:hover {
    background: rgba(255, 255, 255, 0.05);
  }
}

.stat-label {
  display: block;
  font-size: 13px;
  color: rgba(255, 255, 255, 0.7);
  margin-bottom: 8px;
}

.stat-value {
  display: block;
  font-size: 24px;
  font-weight: 700;
  color: #fff;
}

// 页脚
.error-footer {
  width: 100%;
  text-align: center;
  padding-top: 30px;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
}

.footer-text {
  color: rgba(255, 255, 255, 0.5);
  font-size: 12px;
  margin: 0;
}

.footer-divider {
  margin: 0 12px;
  color: rgba(255, 255, 255, 0.3);
}

// 响应式设计
@media (max-width: 768px) {
  .digit {
    font-size: 120px;
  }
  
  .zero {
    width: 120px;
    height: 120px;
  }
  
  .zero-outer {
    font-size: 120px;
  }
  
  .zero-inner {
    width: 80px;
    height: 80px;
  }
  
  .title {
    font-size: 28px;
  }
  
  .description {
    font-size: 16px;
  }
  
  .search-section {
    flex-direction: column;
    
    .search-input {
      max-width: 100%;
    }
  }
  
  .status-info {
    flex-direction: column;
    align-items: center;
    
    .status-item {
      width: 100%;
      max-width: 300px;
    }
  }
  
  .cards-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .action-buttons {
    flex-direction: column;
    align-items: center;
    
    .action-btn {
      width: 100%;
      max-width: 300px;
    }
  }
  
  .stats-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 480px) {
  .digit-container {
    gap: 20px;
  }
  
  .digit {
    font-size: 80px;
  }
  
  .zero {
    width: 80px;
    height: 80px;
  }
  
  .zero-outer {
    font-size: 80px;
  }
  
  .zero-inner {
    width: 50px;
    height: 50px;
  }
  
  .cards-grid {
    grid-template-columns: 1fr;
  }
  
  .stats-grid {
    grid-template-columns: 1fr;
  }
}
</style>