<!-- src/components/layout/Header.vue -->
<template>
  <div class="header-container">
    <!-- 左侧：Logo -->
    <div class="header-left">
      <div class="logo-area" @click="goHome">
        <div class="logo">
          <!-- 使用文字符号代替图标 -->
          <span class="logo-icon">🚚</span>
        </div>
        <div class="logo-text">
          <span class="primary-text">智能物流</span>
          <span class="secondary-text">配送系统</span>
        </div>
      </div>
    </div>
    
    <!-- 右侧：用户操作 -->
    <div class="header-right">
      <!-- 通知中心 -->
      <el-dropdown trigger="click" class="notification-dropdown">
        <div class="notification-icon">
          <el-badge :value="unreadCount" :max="99" :hidden="unreadCount === 0">
            <span class="icon-bell">🔔</span>
          </el-badge>
        </div>
        <template #dropdown>
          <MessageList @unread-change="unreadCount = $event" />
        </template>
      </el-dropdown>
      
      <!-- 用户信息 -->
      <el-dropdown trigger="click" class="user-dropdown">
        <div class="user-info">
          <el-avatar :size="32" :src="userInfo.avatar">
            {{ userInfo.name?.charAt(0) || 'A' }}
          </el-avatar>
          <div class="user-details">
            <span class="user-name">{{ userInfo.name }}</span>
            <span class="user-role">{{ userInfo.role }}</span>
          </div>
          <span class="icon-arrow">▼</span>
        </div>
        <template #dropdown>
          <el-dropdown-menu>
            <el-dropdown-item @click="goProfile">
              <span class="dropdown-icon">👤</span>
              个人中心
            </el-dropdown-item>
            <el-dropdown-divider />
            <el-dropdown-item @click="handleLogout" divided>
              <span class="dropdown-icon">🚪</span>
              退出登录
            </el-dropdown-item>
          </el-dropdown-menu>
        </template>
      </el-dropdown>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useStore } from 'vuex'
import MessageList from './MessageList.vue'

const router = useRouter()
const store = useStore()

// 未读消息数（由 MessageList 通过 unread-change 同步）
const unreadCount = ref(0)

// 计算属性
const userInfo = computed(() => {
  return store.getters.userInfo || {
    name: '管理员',
    avatar: '',
    role: '系统管理员'
  }
})

// 跳转到首页
const goHome = () => {
  router.push('/dashboard')
}

// 跳转到个人中心
const goProfile = () => {
  router.push('/profile')
}

// 退出登录
const handleLogout = async () => {
  try {
    await store.dispatch('auth/logout')
    router.push('/login')
  } catch (error) {
    console.error('退出登录失败:', error)
  }
}
</script>

<style lang="scss" scoped>
.header-container {
  height: 56px;
  background: white;
  border-bottom: 1px solid #ebeef5;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 20px;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.1);
  z-index: 1000;
  /* 固定在页面顶部，始终可见 */
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
}

.header-left {
  .logo-area {
    display: flex;
    align-items: center;
    gap: 12px;
    cursor: pointer;
    user-select: none;
    
    .logo {
      width: 36px;
      height: 36px;
      background: #1a237e;
      border-radius: 8px;
      display: flex;
      align-items: center;
      justify-content: center;
      
      .logo-icon {
        font-size: 20px;
        color: white;
      }
    }
    
    .logo-text {
      display: flex;
      flex-direction: column;
      line-height: 1.2;
      
      .primary-text {
        font-size: 16px;
        font-weight: bold;
        color: #1a237e;
      }
      
      .secondary-text {
        font-size: 12px;
        color: #666;
      }
    }
  }
}

.header-right {
  display: flex;
  align-items: center;
  gap: 20px;
  
  .notification-dropdown {
    .notification-icon {
      cursor: pointer;
      padding: 8px;
      border-radius: 50%;
      transition: background-color 0.3s;
      
      &:hover {
        background: #f5f7fa;
      }
      
      .icon-bell {
        font-size: 18px;
        color: #666;
      }
      
      :deep(.el-badge__content) {
        border: 2px solid white;
      }
    }
  }
  
  .user-dropdown {
    .user-info {
      display: flex;
      align-items: center;
      gap: 10px;
      cursor: pointer;
      padding: 4px 8px;
      border-radius: 20px;
      transition: background-color 0.3s;
      
      &:hover {
        background: #f5f7fa;
      }
      
      .el-avatar {
        background: #1a237e;
        color: white;
        font-weight: bold;
      }
      
      .user-details {
        display: flex;
        flex-direction: column;
        
        .user-name {
          font-size: 14px;
          font-weight: 500;
          color: #303133;
          line-height: 1.2;
        }
        
        .user-role {
          font-size: 12px;
          color: #909399;
          line-height: 1.2;
        }
      }
      
      .icon-arrow {
        color: #909399;
        font-size: 12px;
        margin-left: 4px;
      }
    }
  }
  
  .dropdown-icon {
    margin-right: 8px;
    font-size: 14px;
  }
}

@media (max-width: 768px) {
  .header-container {
    padding: 0 10px;
  }
  
  .user-dropdown {
    .user-info {
      .user-details {
        display: none !important;
      }
      
      .icon-arrow {
        display: none;
      }
    }
  }
}
</style>