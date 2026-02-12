<template>
  <div class="error-page">
    <div class="error-container">
      <div class="error-content">
        <h1 class="error-code">401</h1>
        <h2 class="error-title">未经授权</h2>
        <p class="error-desc">
          抱歉，您没有权限访问此页面
        </p>
        <div class="error-action">
          <el-button type="primary" @click="goLogin">
            <el-icon><UserFilled /></el-icon>
            重新登录
          </el-button>
          <el-button @click="goHome">
            <el-icon><HomeFilled /></el-icon>
            返回首页
          </el-button>
        </div>
      </div>
      <div class="error-image">
        <div class="error-icon-wrap">
          <el-icon :size="160" color="#f5576c"><UserFilled /></el-icon>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router'
import { useStore } from 'vuex'
import { UserFilled, HomeFilled } from '@element-plus/icons-vue'

const router = useRouter()
const store = useStore()

const goLogin = () => {
  store.dispatch('auth/logout')
  router.push('/login')
}

const goHome = () => {
  router.push('/dashboard')
}
</script>

<style scoped>
.error-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
  padding: 20px;
}

.error-container {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 60px;
  max-width: 1000px;
  width: 100%;
  background: rgba(255, 255, 255, 0.95);
  border-radius: 16px;
  padding: 60px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.1);
}

.error-content {
  flex: 1;
  min-width: 300px;
}

.error-code {
  font-size: 120px;
  font-weight: 800;
  color: #f5576c;
  margin: 0;
  line-height: 1;
  text-shadow: 3px 3px 0 rgba(245, 87, 108, 0.1);
}

.error-title {
  font-size: 36px;
  font-weight: 600;
  color: #333;
  margin: 20px 0 10px;
}

.error-desc {
  font-size: 18px;
  color: #666;
  line-height: 1.6;
  margin-bottom: 40px;
  max-width: 400px;
}

.error-action {
  display: flex;
  gap: 16px;
  flex-wrap: wrap;
}

.error-image {
  flex: 1;
  min-width: 300px;
  text-align: center;
}

.error-icon-wrap {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 200px;
}

@media (max-width: 768px) {
  .error-container {
    flex-direction: column;
    padding: 40px 20px;
    gap: 40px;
  }
  
  .error-code {
    font-size: 80px;
  }
  
  .error-title {
    font-size: 28px;
  }
  
  .error-desc {
    font-size: 16px;
  }
}
</style>