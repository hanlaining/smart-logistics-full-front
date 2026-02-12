<!-- src/components/layout/AppLayout.vue -->
<template>
  <div class="app-wrapper">
    <!-- 顶部导航栏 -->
    <Header />
    
    <div class="main-container">
      <!-- 侧边栏 -->
      <Sidebar />
      
      <!-- 主内容区域 -->
      <div class="main-content">
        <!-- 面包屑导航 -->
        <div class="breadcrumb-wrapper">
          <Breadcrumb />
        </div>
        
        <!-- 页面内容 -->
        <div class="page-content">
          <router-view v-slot="{ Component }">
            <transition name="fade-transform" mode="out-in">
              <component :is="Component" />
            </transition>
          </router-view>
        </div>
      </div>
    </div>
    
    <!-- 页脚（可选） -->
    <footer class="app-footer">
      <div class="footer-content">
        <p>© 2024 智能物流配送管理系统 - 计算机科学与技术毕业设计</p>
      </div>
    </footer>
  </div>
</template>

<script setup>
import Header from './Header.vue'
import Sidebar from './Sidebar.vue'
import Breadcrumb from './Breadcrumb.vue'
</script>

<style scoped>
.app-wrapper {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  /* 预留出顶部 Header 的高度，避免内容被遮挡 */
  padding-top: 56px;
}

.main-container {
  display: flex;
  flex: 1;
  overflow: hidden;
  /* 预留出左侧 Sidebar 的宽度，避免内容被遮挡 */
  margin-left: 220px;
}

.main-content {
  flex: 1;
  padding: 20px;
  overflow: auto;
  background: #f5f7fa;
  /* 减去 Header(56px) + Footer(40px) 的高度 */
  min-height: calc(100vh - 96px);
}

.breadcrumb-wrapper {
  margin-bottom: 20px;
  background: white;
  padding: 12px 20px;
  border-radius: 6px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.page-content {
  background: transparent;
  padding: 0;
  min-height: 400px;
}

.app-footer {
  height: 40px;
  background: white;
  border-top: 1px solid #ebeef5;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  
  .footer-content {
    text-align: center;
    
    p {
      margin: 0;
      color: #909399;
      font-size: 12px;
      line-height: 1.4;
    }
  }
}

/* 页面切换动画 */
.fade-transform-leave-active,
.fade-transform-enter-active {
  transition: all 0.3s;
}

.fade-transform-enter-from {
  opacity: 0;
  transform: translateX(-10px);
}

.fade-transform-leave-to {
  opacity: 0;
  transform: translateX(10px);
}
</style>