<template>
  <div class="stat-card" :style="{ background: backgroundColor }">
    <div class="stat-card-content">
      <div class="stat-info">
        <div class="stat-title">{{ title }}</div>
        <div class="stat-value">{{ value }}</div>
        <div class="stat-trend" :class="trendClass">
          <el-icon v-if="trendIcon">
            <component :is="trendIcon" />
          </el-icon>
          <span>{{ trendText }}</span>
        </div>
      </div>
      <div class="stat-icon">
        <el-icon :size="40" :color="iconColor">
          <component :is="icon" />
        </el-icon>
      </div>
    </div>
    <div class="stat-footer">
      <span class="footer-text">{{ footerText }}</span>
      <slot name="footer"></slot>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  title: {
    type: String,
    default: ''
  },
  value: {
    type: [String, Number],
    default: '0'
  },
  icon: {
    type: String,
    default: 'TrendCharts'
  },
  iconColor: {
    type: String,
    default: '#1890ff'
  },
  backgroundColor: {
    type: String,
    default: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
  },
  trend: {
    type: String,
    default: 'up' // up, down, stable
  },
  trendText: {
    type: String,
    default: ''
  },
  footerText: {
    type: String,
    default: ''
  }
})

const trendClass = computed(() => ({
  'trend-up': props.trend === 'up',
  'trend-down': props.trend === 'down',
  'trend-stable': props.trend === 'stable'
}))

const trendIcon = computed(() => {
  switch (props.trend) {
    case 'up':
      return 'Top'
    case 'down':
      return 'Bottom'
    default:
      return null
  }
})
</script>

<style scoped>
.stat-card {
  border-radius: 8px;
  padding: 20px;
  color: white;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
  transition: all 0.3s ease;
  height: 100%;
  display: flex;
  flex-direction: column;
}

.stat-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 5px 20px 0 rgba(0, 0, 0, 0.15);
}

.stat-card-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex: 1;
  margin-bottom: 16px;
}

.stat-info {
  flex: 1;
}

.stat-title {
  font-size: 14px;
  opacity: 0.9;
  margin-bottom: 8px;
  font-weight: 400;
}

.stat-value {
  font-size: 24px;
  font-weight: 600;
  margin-bottom: 12px;
  line-height: 1;
}

.stat-trend {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  font-weight: 500;
}

.trend-up {
  color: #52c41a;
}

.trend-down {
  color: #f5222d;
}

.trend-stable {
  color: #faad14;
}

.stat-icon {
  margin-left: 16px;
}

.stat-footer {
  border-top: 1px solid rgba(255, 255, 255, 0.1);
  padding-top: 12px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.footer-text {
  font-size: 12px;
  opacity: 0.8;
}
</style>