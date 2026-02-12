<template>
  <div class="error-403">
    <div class="error-content">
      <!-- 图片注释区域 -->
      <div class="image-placeholder">
        <!-- 注释：如果需要使用图片，请取消下面这行的注释并确保图片存在 -->
        <!-- <img src="@/assets/images/403.svg" alt="403" class="error-image"> -->
        
        <!-- 备用：CSS实现的锁图标 -->
        <div class="lock-icon">
          <div class="lock-body">
            <div class="lock-circle"></div>
            <div class="lock-base"></div>
          </div>
        </div>
      </div>

      <h1 class="error-code">403</h1>
      <h2 class="error-title">禁止访问</h2>
      
      <p class="error-message">
        抱歉，您没有权限访问此页面。
        这可能是因为您的账户权限不足或当前角色无法访问此功能。
      </p>

      <!-- 权限说明 -->
      <div class="permission-info">
        <h3><i class="el-icon-info"></i> 权限说明</h3>
        <div class="roles-grid">
          <div class="role-card">
            <div class="role-icon admin">
              <i class="el-icon-user"></i>
            </div>
            <div class="role-content">
              <h4>管理员</h4>
              <p>拥有系统所有权限</p>
            </div>
          </div>
          <div class="role-card">
            <div class="role-icon manager">
              <i class="el-icon-office-building"></i>
            </div>
            <div class="role-content">
              <h4>物流经理</h4>
              <p>可以查看报表和分析数据</p>
            </div>
          </div>
          <div class="role-card">
            <div class="role-icon dispatcher">
              <i class="el-icon-sort"></i>
            </div>
            <div class="role-content">
              <h4>调度员</h4>
              <p>可以查看和管理所有订单</p>
            </div>
          </div>
          <div class="role-card">
            <div class="role-icon courier">
              <i class="el-icon-truck"></i>
            </div>
            <div class="role-content">
              <h4>配送员</h4>
              <p>只能查看自己的配送任务</p>
            </div>
          </div>
        </div>
      </div>

      <!-- 操作按钮 -->
      <div class="action-buttons">
        <el-button 
          type="primary" 
          size="large"
          @click="goHome"
          class="primary-btn"
        >
          <i class="el-icon-house"></i>
          返回首页
        </el-button>
        
        <el-button 
          size="large"
          @click="goBack"
          class="secondary-btn"
        >
          <i class="el-icon-back"></i>
          返回上一页
        </el-button>
        
        <el-button 
          type="success"
          size="large"
          @click="applyPermission"
          class="apply-btn"
        >
          <i class="el-icon-s-claim"></i>
          申请权限
        </el-button>
      </div>

      <!-- 技术支持 -->
      <div class="support-section">
        <p>如需获取访问权限，请联系系统管理员</p>
        <el-button 
          type="primary"
          link
          @click="contactAdmin"
          class="contact-link"
        >
          <i class="el-icon-service"></i>
          联系管理员
        </el-button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'

const router = useRouter()

// 返回首页
const goHome = () => {
  router.push('/')
}

// 返回上一页
const goBack = () => {
  router.back()
}

// 申请权限
const applyPermission = () => {
  ElMessage.warning({
    message: '请通过企业微信向管理员申请权限提升',
    duration: 3000
  })
}

// 联系管理员
const contactAdmin = () => {
  ElMessage.info({
    message: '管理员邮箱：admin@logistics.com\n联系电话：13800138000',
    duration: 3000
  })
}
</script>

<style scoped lang="scss">
/* 403页面样式与404类似，调整一些颜色和图标 */
.error-403 {
  min-height: 100vh;
  background: linear-gradient(135deg, #4a148c 0%, #6a1b9a 50%, #8e24aa 100%);
  /* 其他样式与404相同 */
  /* ... 可以复用404的大部分样式 ... */
}
</style>