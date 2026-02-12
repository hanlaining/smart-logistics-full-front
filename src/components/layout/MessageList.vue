<template>
  <div class="message-list-wrap">
    <div class="message-list-header">
      <span class="message-list-title">消息通知</span>
      <el-badge :value="unreadCount" :max="99" type="danger" :hidden="unreadCount === 0" />
      <el-button
        v-if="messages.length > 0"
        type="primary"
        link
        size="small"
        class="btn-read-all"
        @click="markAllAsRead"
      >
        全部已读
      </el-button>
    </div>

    <div class="message-list-body">
      <el-empty
        v-if="messages.length === 0"
        description="暂无新消息"
        :image-size="64"
        class="message-empty"
      >
        <template #image>
          <el-icon :size="48" color="#c0c4cc"><Bell /></el-icon>
        </template>
      </el-empty>

      <ul v-else class="message-items">
        <li
          v-for="message in messages"
          :key="message.id"
          class="message-item"
          :class="{ unread: !message.read }"
          @click="handleMessageClick(message)"
        >
          <div class="message-item-left" :class="'type-' + (message.type || 'info')">
            <el-icon class="message-icon">
              <component :is="getMessageIcon(message.type)" />
            </el-icon>
          </div>
          <div class="message-item-right">
            <div class="message-title">{{ message.title }}</div>
            <div class="message-desc">{{ message.content }}</div>
            <div class="message-meta">
              <el-tag v-if="!message.read" type="danger" size="small" round>未读</el-tag>
              <span class="message-time">{{ formatTime(message.time) }}</span>
            </div>
          </div>
        </li>
      </ul>
    </div>

    <div class="message-list-footer">
      <el-button type="primary" link size="small" block @click="viewAllMessages">
        查看全部消息
      </el-button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { useRouter } from 'vue-router'
import { Bell, CircleCheck, Warning, InfoFilled } from '@element-plus/icons-vue'

const router = useRouter()

const emit = defineEmits(['unread-change'])

const messages = ref([
  {
    id: 1,
    type: 'success',
    title: '订单配送完成',
    content: '订单 ORD202401150001 已成功配送至客户',
    time: new Date().getTime() - 3600000,
    read: false
  },
  {
    id: 2,
    type: 'warning',
    title: '车辆异常提醒',
    content: '车辆京A12345 GPS 信号丢失，请及时处理',
    time: new Date().getTime() - 7200000,
    read: false
  },
  {
    id: 3,
    type: 'info',
    title: '系统通知',
    content: '系统将于今晚 22:00 进行例行维护',
    time: new Date().getTime() - 86400000,
    read: true
  }
])

const unreadCount = computed(() => messages.value.filter((m) => !m.read).length)

watch(unreadCount, (n) => emit('unread-change', n), { immediate: true })

const getMessageIcon = (type) => {
  const iconMap = {
    success: CircleCheck,
    warning: Warning,
    info: InfoFilled
  }
  return iconMap[type] || Bell
}

const formatTime = (timestamp) => {
  const now = new Date()
  const time = new Date(timestamp)
  const diff = now - time
  if (diff < 60000) return '刚刚'
  if (diff < 3600000) return `${Math.floor(diff / 60000)} 分钟前`
  if (diff < 86400000) return `${Math.floor(diff / 3600000)} 小时前`
  return `${Math.floor(diff / 86400000)} 天前`
}

const handleMessageClick = (message) => {
  message.read = true
}

const markAllAsRead = () => {
  messages.value.forEach((msg) => {
    msg.read = true
  })
}

const viewAllMessages = () => {
  router.push('/message')
}
</script>

<style lang="scss" scoped>
.message-list-wrap {
  width: 360px;
  max-width: 90vw;
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  overflow: hidden;
}

.message-list-header {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 16px;
  border-bottom: 1px solid #ebeef5;
  background: #fafafa;

  .message-list-title {
    font-size: 15px;
    font-weight: 600;
    color: #303133;
  }
  .btn-read-all {
    margin-left: auto;
  }
}

.message-list-body {
  max-height: 320px;
  overflow-y: auto;
}

.message-empty {
  padding: 24px 16px;
}

.message-items {
  list-style: none;
  margin: 0;
  padding: 8px 0;
}

.message-item {
  display: flex;
  gap: 12px;
  padding: 12px 16px;
  cursor: pointer;
  transition: background 0.2s;
  border-bottom: 1px solid #f0f2f5;

  &:last-child {
    border-bottom: none;
  }
  &:hover {
    background: #f5f7fa;
  }
  &.unread {
    background: #f0f7ff;
    .message-title {
      font-weight: 600;
    }
  }
}

.message-item-left {
  flex-shrink: 0;
  width: 40px;
  height: 40px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;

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
  &.type-danger {
    background: #fef0f0;
    color: #f56c6c;
  }
}

.message-icon {
  font-size: 20px;
}

.message-item-right {
  flex: 1;
  min-width: 0;
}

.message-title {
  font-size: 14px;
  color: #303133;
  margin-bottom: 4px;
  line-height: 1.4;
}

.message-desc {
  font-size: 12px;
  color: #909399;
  line-height: 1.5;
  margin-bottom: 6px;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.message-meta {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.message-time {
  font-size: 11px;
  color: #c0c4cc;
}

.message-list-footer {
  padding: 8px 16px;
  border-top: 1px solid #ebeef5;
  background: #fafafa;
}
</style>
