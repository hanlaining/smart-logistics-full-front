<template>
  <div class="message-center-container">
    <el-card class="header-card">
      <template #header>
        <div class="card-header">
          <span>消息中心</span>
          <el-button type="primary" link @click="markAllAsRead" :disabled="unreadCount === 0">
            全部已读
          </el-button>
        </div>
      </template>
    </el-card>

    <el-card class="list-card">
      <el-empty v-if="messages.length === 0" description="暂无消息" :image-size="80" />
      <ul v-else class="message-list">
        <li
          v-for="message in messages"
          :key="message.id"
          class="message-row"
          :class="{ unread: !message.read }"
          @click="markOneRead(message)"
        >
          <div class="message-icon-wrap" :class="'type-' + (message.type || 'info')">
            <el-icon><component :is="getMessageIcon(message.type)" /></el-icon>
          </div>
          <div class="message-content">
            <div class="message-title">{{ message.title }}</div>
            <div class="message-desc">{{ message.content }}</div>
            <div class="message-meta">
              <el-tag v-if="!message.read" type="danger" size="small" round>未读</el-tag>
              <span class="message-time">{{ formatTime(message.time) }}</span>
            </div>
          </div>
        </li>
      </ul>
    </el-card>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { CircleCheck, Warning, InfoFilled, Bell } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'

const messages = ref([
  { id: 1, type: 'success', title: '订单配送完成', content: '订单 ORD202401150001 已成功配送至客户', time: Date.now() - 3600000, read: false },
  { id: 2, type: 'warning', title: '车辆异常提醒', content: '车辆京A12345 GPS 信号丢失，请及时处理', time: Date.now() - 7200000, read: false },
  { id: 3, type: 'info', title: '系统通知', content: '系统将于今晚 22:00 进行例行维护', time: Date.now() - 86400000, read: true },
])

const unreadCount = computed(() => messages.value.filter((m) => !m.read).length)

const getMessageIcon = (type) => {
  const map = { success: CircleCheck, warning: Warning, info: InfoFilled }
  return map[type] || Bell
}

const formatTime = (timestamp) => {
  const d = new Date(timestamp)
  return d.toLocaleString('zh-CN', { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' })
}

const markOneRead = (message) => {
  message.read = true
}

const markAllAsRead = () => {
  messages.value.forEach((m) => { m.read = true })
  ElMessage.success('已全部标为已读')
}
</script>

<style lang="scss" scoped>
.message-center-container {
  padding: 20px;
  background: #f5f6f8;
  min-height: calc(100vh - 200px);
}

.header-card {
  margin-bottom: 16px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.list-card {
  :deep(.el-card__body) {
    padding: 0;
  }
}

.message-list {
  list-style: none;
  margin: 0;
  padding: 0;
}

.message-row {
  display: flex;
  align-items: flex-start;
  gap: 16px;
  padding: 16px 20px;
  border-bottom: 1px solid #ebeef5;
  cursor: pointer;
  transition: background 0.2s;

  &:last-child {
    border-bottom: none;
  }
  &:hover {
    background: #fafafa;
  }
  &.unread {
    background: #f0f7ff;
  }
}

.message-icon-wrap {
  width: 44px;
  height: 44px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;

  &.type-success {
    background: #e1f3d8;
    color: #67c23a;
  }
  &.type-warning {
    background: #fdf6ec;
    color: #e6a23c;
  }
  &.type-info {
    background: #e8f4fd;
    color: #1890ff;
  }
}

.message-content {
  flex: 1;
  min-width: 0;
}

.message-title {
  font-size: 15px;
  font-weight: 600;
  color: #303133;
  margin-bottom: 6px;
}

.message-desc {
  font-size: 13px;
  color: #606266;
  line-height: 1.5;
  margin-bottom: 8px;
}

.message-meta {
  display: flex;
  align-items: center;
  gap: 8px;
}

.message-time {
  font-size: 12px;
  color: #909399;
}
</style>
