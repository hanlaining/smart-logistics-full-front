<template>
  <div class="profile-container">
    <el-row :gutter="24">
      <!-- 左侧：个人信息 -->
      <el-col :xs="24" :sm="24" :md="10" :lg="8">
        <el-card class="profile-card" shadow="never">
          <template #header>
            <div class="card-header">
              <span>个人信息</span>
              <el-button type="primary" link @click="editProfile" class="btn-edit">
                <el-icon><Edit /></el-icon> 编辑
              </el-button>
            </div>
          </template>
          
          <div class="user-info">
            <div class="avatar-container">
              <el-avatar :size="100" :src="userInfo.avatar" class="avatar">
                {{ userInfo.name?.charAt(0) }}
              </el-avatar>
              <el-upload
                class="avatar-uploader"
                action="/api/upload"
                :show-file-list="false"
                :on-success="handleAvatarSuccess"
                :before-upload="beforeAvatarUpload"
              >
                <el-button type="primary" round class="upload-btn">
                  <el-icon><Camera /></el-icon>
                </el-button>
              </el-upload>
            </div>
            
            <div class="user-details">
              <h3>{{ userInfo.name }}</h3>
              <p class="user-role">{{ userInfo.roleName }}</p>
              
              <div class="user-stats">
                <div class="stat-item">
                  <span class="stat-label">员工ID</span>
                  <span class="stat-value">{{ userInfo.employeeId }}</span>
                </div>
                <div class="stat-item">
                  <span class="stat-label">部门</span>
                  <span class="stat-value">{{ userInfo.department }}</span>
                </div>
                <div class="stat-item">
                  <span class="stat-label">入职时间</span>
                  <span class="stat-value">{{ userInfo.joinDate }}</span>
                </div>
              </div>
            </div>
          </div>
          
          <div class="contact-info">
            <el-divider>联系方式</el-divider>
            <div class="contact-item">
              <el-icon><Message /></el-icon>
              <span>{{ userInfo.email }}</span>
            </div>
            <div class="contact-item">
              <el-icon><Phone /></el-icon>
              <span>{{ userInfo.phone }}</span>
            </div>
          </div>
        </el-card>
        
        <!-- 修改密码 -->
        <el-card class="password-card" shadow="never">
          <template #header>
            <div class="card-header">
              <span>修改密码</span>
            </div>
          </template>
          
          <el-form 
            ref="passwordFormRef" 
            :model="passwordForm" 
            :rules="passwordRules"
            label-width="80px"
          >
            <el-form-item label="原密码" prop="oldPassword">
              <el-input
                v-model="passwordForm.oldPassword"
                type="password"
                placeholder="请输入原密码"
                show-password
              />
            </el-form-item>
            
            <el-form-item label="新密码" prop="newPassword">
              <el-input
                v-model="passwordForm.newPassword"
                type="password"
                placeholder="请输入新密码"
                show-password
              />
            </el-form-item>
            
            <el-form-item label="确认密码" prop="confirmPassword">
              <el-input
                v-model="passwordForm.confirmPassword"
                type="password"
                placeholder="请再次输入新密码"
                show-password
              />
            </el-form-item>
            
            <el-form-item>
              <el-button type="primary" @click="submitPassword" :loading="passwordLoading">
                修改密码
              </el-button>
            </el-form-item>
          </el-form>
        </el-card>
      </el-col>
      
      <!-- 右侧：统计和日志 -->
      <el-col :xs="24" :sm="24" :md="14" :lg="16">
        <!-- 工作统计 -->
        <el-card class="stats-card" shadow="never">
          <template #header>
            <div class="card-header">
              <span>工作统计</span>
              <el-select v-model="timeRange" placeholder="选择时间范围" size="default" class="time-select">
                <el-option label="本周" value="week" />
                <el-option label="本月" value="month" />
                <el-option label="本季度" value="quarter" />
                <el-option label="本年" value="year" />
              </el-select>
            </div>
          </template>
          
          <el-row :gutter="16">
            <el-col :xs="12" :sm="12" :md="6">
              <div class="stat-number">
                <div class="number-value">{{ stats.totalOrders }}</div>
                <div class="number-label">总订单数</div>
              </div>
            </el-col>
            <el-col :xs="12" :sm="12" :md="6">
              <div class="stat-number">
                <div class="number-value">{{ stats.completedOrders }}</div>
                <div class="number-label">已完成</div>
              </div>
            </el-col>
            <el-col :xs="12" :sm="12" :md="6">
              <div class="stat-number">
                <div class="number-value">{{ stats.dispatchCount }}</div>
                <div class="number-label">调度次数</div>
              </div>
            </el-col>
            <el-col :xs="12" :sm="12" :md="6">
              <div class="stat-number">
                <div class="number-value">{{ stats.efficiency }}%</div>
                <div class="number-label">平均效率</div>
              </div>
            </el-col>
          </el-row>
        </el-card>
        
        <!-- 操作日志 -->
        <el-card class="log-card" shadow="never">
          <template #header>
            <div class="card-header">
              <span>最近操作日志</span>
              <router-link to="/system/log" class="link-all">查看全部</router-link>
            </div>
          </template>
          
          <el-table :data="operationLogs" style="width: 100%">
            <el-table-column prop="time" label="时间" width="180">
              <template #default="{ row }">
                {{ formatDate(row.time) }}
              </template>
            </el-table-column>
            <el-table-column prop="module" label="模块" width="120" />
            <el-table-column prop="action" label="操作" />
            <el-table-column prop="result" label="结果" width="100">
              <template #default="{ row }">
                <StatusTag :status="row.result" />
              </template>
            </el-table-column>
            <el-table-column prop="ip" label="IP地址" width="150" />
          </el-table>
        </el-card>
        
        <!-- 编辑个人信息对话框 -->
        <el-dialog
          v-model="editDialogVisible"
          title="编辑个人信息"
          width="500px"
        >
          <el-form 
            ref="editFormRef" 
            :model="editForm" 
            :rules="editRules"
            label-width="100px"
          >
            <el-form-item label="姓名" prop="name">
              <el-input v-model="editForm.name" placeholder="请输入姓名" />
            </el-form-item>
            
            <el-form-item label="邮箱" prop="email">
              <el-input v-model="editForm.email" placeholder="请输入邮箱" />
            </el-form-item>
            
            <el-form-item label="手机号" prop="phone">
              <el-input v-model="editForm.phone" placeholder="请输入手机号" />
            </el-form-item>
            
            <el-form-item label="部门" prop="department">
              <el-input v-model="editForm.department" placeholder="请输入部门" />
            </el-form-item>
            
            <el-form-item label="职位" prop="position">
              <el-input v-model="editForm.position" placeholder="请输入职位" />
            </el-form-item>
          </el-form>
          
          <template #footer>
            <span class="dialog-footer">
              <el-button @click="editDialogVisible = false">取消</el-button>
              <el-button type="primary" @click="submitEdit" :loading="editLoading">
                保存
              </el-button>
            </span>
          </template>
        </el-dialog>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useStore } from 'vuex'
import { ElMessage } from 'element-plus'
import StatusTag from '@/components/common/StatusTag.vue'
import { Edit, Camera, Message, Phone } from '@element-plus/icons-vue'
import { updateProfile, changePassword, getOperationLogs } from '@/api/modules/user'

const router = useRouter()
const store = useStore()

// 用户信息
const userInfo = ref({
  id: '001',
  name: '张物流',
  roleName: '调度管理员',
  employeeId: 'EMP2023001',
  department: '物流调度部',
  position: '高级调度员',
  email: 'zhang@logistics.com',
  phone: '13800138000',
  avatar: 'https://cube.elemecdn.com/0/88/03b0d39583f48206768a7534e55bcpng.png',
  joinDate: '2023-01-15'
})

// 工作统计
const timeRange = ref('week')
const stats = reactive({
  totalOrders: 2456,
  completedOrders: 2187,
  dispatchCount: 134,
  efficiency: 89.2
})

// 操作日志
const operationLogs = ref([
  { time: '2024-01-15 14:30', module: '订单管理', action: '创建新订单', result: 'success', ip: '192.168.1.100' },
  { time: '2024-01-15 11:20', module: '配送调度', action: '执行路径优化', result: 'success', ip: '192.168.1.100' },
  { time: '2024-01-14 16:45', module: '地图监控', action: '查看车辆轨迹', result: 'success', ip: '192.168.1.100' },
  { time: '2024-01-14 09:15', module: '订单管理', action: '修改订单状态', result: 'warning', ip: '192.168.1.100' },
  { time: '2024-01-13 15:30', module: '系统设置', action: '修改个人资料', result: 'success', ip: '192.168.1.100' }
])

// 编辑表单
const editDialogVisible = ref(false)
const editFormRef = ref(null)
const editLoading = ref(false)
const editForm = reactive({
  name: '',
  email: '',
  phone: '',
  department: '',
  position: ''
})

const editRules = {
  name: [{ required: true, message: '请输入姓名', trigger: 'blur' }],
  email: [
    { required: true, message: '请输入邮箱', trigger: 'blur' },
    { type: 'email', message: '请输入正确的邮箱地址', trigger: 'blur' }
  ],
  phone: [
    { required: true, message: '请输入手机号', trigger: 'blur' },
    { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号', trigger: 'blur' }
  ]
}

// 密码表单
const passwordFormRef = ref(null)
const passwordLoading = ref(false)
const passwordForm = reactive({
  oldPassword: '',
  newPassword: '',
  confirmPassword: ''
})

const validateConfirmPassword = (rule, value, callback) => {
  if (value !== passwordForm.newPassword) {
    callback(new Error('两次输入的密码不一致'))
  } else {
    callback()
  }
}

const passwordRules = {
  oldPassword: [{ required: true, message: '请输入原密码', trigger: 'blur' }],
  newPassword: [
    { required: true, message: '请输入新密码', trigger: 'blur' },
    { min: 6, message: '密码长度至少6位', trigger: 'blur' }
  ],
  confirmPassword: [
    { required: true, message: '请确认密码', trigger: 'blur' },
    { validator: validateConfirmPassword, trigger: 'blur' }
  ]
}

// 方法
const editProfile = () => {
  Object.assign(editForm, userInfo.value)
  editDialogVisible.value = true
}

const submitEdit = async () => {
  if (!editFormRef.value) return
  
  try {
    await editFormRef.value.validate()
    editLoading.value = true
    
    // 调用API更新用户信息
    const result = await updateProfile(editForm)
    
    if (result.success) {
      Object.assign(userInfo.value, editForm)
      ElMessage.success('个人信息更新成功')
      editDialogVisible.value = false
    }
  } catch (error) {
    console.error('更新失败:', error)
  } finally {
    editLoading.value = false
  }
}

const submitPassword = async () => {
  if (!passwordFormRef.value) return
  
  try {
    await passwordFormRef.value.validate()
    passwordLoading.value = true
    
    // 调用API修改密码
    const result = await changePassword({
      oldPassword: passwordForm.oldPassword,
      newPassword: passwordForm.newPassword
    })
    
    if (result.success) {
      ElMessage.success('密码修改成功')
      passwordFormRef.value.resetFields()
    }
  } catch (error) {
    console.error('密码修改失败:', error)
  } finally {
    passwordLoading.value = false
  }
}

const handleAvatarSuccess = (response) => {
  userInfo.value.avatar = response.data.url
  ElMessage.success('头像上传成功')
}

const beforeAvatarUpload = (file) => {
  const isImage = file.type.startsWith('image/')
  const isLt2M = file.size / 1024 / 1024 < 2
  
  if (!isImage) {
    ElMessage.error('只能上传图片文件')
    return false
  }
  
  if (!isLt2M) {
    ElMessage.error('图片大小不能超过2MB')
    return false
  }
  
  return true
}

const viewAllLogs = () => {
  router.push('/system/log')
}

const formatDate = (dateStr) => {
  return new Date(dateStr).toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

onMounted(() => {
  // 从store获取用户信息
  const user = store.state.user.userInfo
  if (user) {
    userInfo.value = { ...userInfo.value, ...user }
  }
  
  // 加载操作日志
  loadOperationLogs()
})

const loadOperationLogs = async () => {
  try {
    const response = await getOperationLogs({ page: 1, limit: 10 })
    // 处理响应数据格式：可能是 { data: { list: [] } } 或直接 { list: [] }
    if (response && response.data && Array.isArray(response.data.list)) {
      operationLogs.value = response.data.list
    } else if (response && Array.isArray(response.list)) {
      operationLogs.value = response.list
    } else if (Array.isArray(response)) {
      operationLogs.value = response
    } else {
      operationLogs.value = []
    }
  } catch (error) {
    console.error('加载操作日志失败:', error)
    operationLogs.value = []
  }
}
</script>

<style lang="scss" scoped>
.profile-container {
  padding: 24px;
  background: #f5f6f8;
  min-height: calc(100vh - 120px);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.btn-edit,
.link-all {
  color: #1890ff;
  text-decoration: none;
  font-size: 14px;
}
.link-all:hover {
  text-decoration: underline;
}

.profile-card,
.password-card {
  border-radius: 10px;
  margin-bottom: 20px;
  border: 1px solid #e8e8e8;
}

.user-info {
  text-align: center;
  padding: 16px 0;
}

.avatar-container {
  position: relative;
  display: inline-block;
  margin-bottom: 16px;
}

.avatar-uploader {
  position: absolute;
  bottom: 0;
  right: 0;
}

.upload-btn {
  padding: 6px;
  min-width: auto;
  background: #1890ff;
  border-color: #1890ff;
}

.user-details h3 {
  margin: 8px 0 4px;
  font-size: 18px;
  font-weight: 600;
  color: #303133;
}

.user-role {
  color: #606266;
  margin-bottom: 16px;
  font-size: 14px;
}

.user-stats {
  background: #fafafa;
  border-radius: 8px;
  padding: 14px;
  margin-top: 16px;
  border: 1px solid #f0f0f0;
}

.stat-item {
  display: flex;
  justify-content: space-between;
  padding: 8px 0;
  border-bottom: 1px solid #f0f0f0;
}

.stat-item:last-child {
  border-bottom: none;
}

.stat-label {
  color: #909399;
  font-size: 13px;
}

.stat-value {
  font-weight: 500;
  color: #303133;
}

.contact-info {
  margin-top: 16px;
}

.contact-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 0;
  color: #606266;
}

.contact-item .el-icon {
  color: #1890ff;
}

.stats-card {
  margin-bottom: 20px;
  border-radius: 10px;
  border: 1px solid #e8e8e8;
}

.stat-number {
  text-align: center;
  padding: 20px 12px;
}

.number-value {
  font-size: 26px;
  font-weight: 600;
  color: #303133;
  margin-bottom: 6px;
}

.number-label {
  color: #909399;
  font-size: 13px;
}

.log-card {
  margin-top: 0;
  border-radius: 10px;
  border: 1px solid #e8e8e8;
}
</style>