<template>
  <div class="error-500">
    <div class="error-content">
      <!-- 图片注释区域 -->
      <div class="image-placeholder">
        <!-- 注释：如果需要使用图片，请取消下面这行的注释并确保图片存在 -->
        <!-- <img src="@/assets/images/500.svg" alt="500" class="error-image"> -->
        
        <!-- 备用：CSS实现的服务器图标 -->
        <div class="server-icon">
          <div class="server-body">
            <div class="server-screen"></div>
            <div class="server-light"></div>
          </div>
        </div>
      </div>

      <h1 class="error-code">500</h1>
      <h2 class="error-title">服务器内部错误</h2>
      
      <p class="error-message">
        抱歉，服务器出现了问题，请稍后再试。
        我们的技术团队已经收到通知，正在紧急修复中。
      </p>

      <!-- 错误详情 -->
      <div class="error-details">
        <div class="detail-item">
          <i class="el-icon-warning"></i>
          <span>错误类型：服务器内部错误</span>
        </div>
        <div class="detail-item">
          <i class="el-icon-time"></i>
          <span>错误时间：{{ currentTime }}</span>
        </div>
        <div class="detail-item">
          <i class="el-icon-refresh"></i>
          <span>自动重试倒计时：{{ countdown }}秒</span>
        </div>
      </div>

      <!-- 操作按钮 -->
      <div class="action-buttons">
        <el-button 
          type="primary" 
          size="large"
          @click="refreshPage"
          class="refresh-btn"
        >
          <i class="el-icon-refresh"></i>
          立即刷新
        </el-button>
        
        <el-button 
          size="large"
          @click="goHome"
          class="home-btn"
        >
          <i class="el-icon-house"></i>
          返回首页
        </el-button>
        
        <el-button 
          type="primary"
          link
          size="large"
          @click="viewSystemStatus"
          class="status-btn"
        >
          <i class="el-icon-monitor"></i>
          查看系统状态
        </el-button>
      </div>

      <!-- 技术支持 -->
      <div class="support-section">
        <p>如果问题持续存在，请立即联系技术支持团队</p>
        <div class="contact-ways">
          <el-button type="primary" link @click="callSupport">
            <i class="el-icon-phone"></i> 电话支持
          </el-button>
          <el-button type="primary" link @click="emailSupport">
            <i class="el-icon-message"></i> 邮件支持
          </el-button>
          <el-button type="primary" link @click="onlineSupport">
            <i class="el-icon-chat-dot-round"></i> 在线客服
          </el-button>
        </div>
      </div>

      <!-- 状态监控 -->
      <div class="status-monitor">
        <h4><i class="el-icon-data-line"></i> 系统状态监控</h4>
        <div class="status-items">
          <div class="status-item" :class="status.application">
            <span>应用服务</span>
            <el-tag :type="status.application === 'normal' ? 'success' : 'danger'">
              {{ status.application === 'normal' ? '正常' : '异常' }}
            </el-tag>
          </div>
          <div class="status-item" :class="status.database">
            <span>数据库服务</span>
            <el-tag :type="status.database === 'normal' ? 'success' : 'warning'">
              {{ status.database === 'normal' ? '正常' : '缓慢' }}
            </el-tag>
          </div>
          <div class="status-item" :class="status.api">
            <span>API服务</span>
            <el-tag :type="status.api === 'normal' ? 'success' : 'danger'">
              {{ status.api === 'normal' ? '正常' : '异常' }}
            </el-tag>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'

const router = useRouter()
const currentTime = ref('')
const countdown = ref(30)
const timer = ref(null)

// 模拟系统状态
const status = ref({
  application: 'error',
  database: 'slow',
  api: 'error'
})

// 格式化时间
const formatTime = () => {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  const hour = String(now.getHours()).padStart(2, '0')
  const minute = String(now.getMinutes()).padStart(2, '0')
  const second = String(now.getSeconds()).padStart(2, '0')
  currentTime.value = `${year}-${month}-${day} ${hour}:${minute}:${second}`
}

// 倒计时
const startCountdown = () => {
  timer.value = setInterval(() => {
    if (countdown.value > 0) {
      countdown.value--
    } else {
      clearInterval(timer.value)
      refreshPage()
    }
  }, 1000)
}

// 刷新页面
const refreshPage = () => {
  window.location.reload()
}

// 返回首页
const goHome = () => {
  router.push('/')
}

// 查看系统状态
const viewSystemStatus = () => {
  ElMessage.info('正在获取系统状态报告...')
  // 这里可以添加获取系统状态的逻辑
}

// 联系技术支持
const callSupport = () => {
  ElMessage.info('技术支持热线：400-1234-5678')
}

const emailSupport = () => {
  ElMessage.info('技术邮箱：tech@logistics.com')
}

const onlineSupport = () => {
  ElMessage.info('在线客服：工作时间内可通过官网联系')
}

// 组件挂载
onMounted(() => {
  formatTime()
  startCountdown()
  // 每秒更新时间
  setInterval(formatTime, 1000)
})

// 组件卸载
onUnmounted(() => {
  if (timer.value) {
    clearInterval(timer.value)
  }
})
</script>

<style scoped lang="scss">
/* 500页面样式 */
.error-500 {
  min-height: 100vh;
  background: linear-gradient(135deg, #c62828 0%, #d32f2f 50%, #e53935 100%);
  /* 其他样式与404类似，调整颜色 */
  /* ... */
}
</style>