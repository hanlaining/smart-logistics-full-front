<template>
  <div class="register-container">
    <div class="register-wrapper">
      <!-- 左侧科技感背景 -->
      <div class="register-left">
        <div class="logo-area">
          <div class="logo">
            <i class="el-icon-truck"></i>
            <span class="logo-text">智能物流系统</span>
          </div>
        </div>
        
        <div class="left-content">
          <h1 class="slogan">加入智能物流新时代</h1>
          <p class="description">高效、智能、可视化的物流配送管理平台</p>
          
          <div class="features">
            <div class="feature-item">
              <i class="el-icon-map-location feature-icon"></i>
              <div>
                <h4>智能路径规划</h4>
                <p>基于AI算法的最优配送路径</p>
              </div>
            </div>
            <div class="feature-item">
              <i class="el-icon-data-analysis feature-icon"></i>
              <div>
                <h4>实时可视化</h4>
                <p>全程监控物流状态与数据</p>
              </div>
            </div>
            <div class="feature-item">
              <i class="el-icon-monitor feature-icon"></i>
              <div>
                <h4>数据大屏</h4>
                <p>全面的物流数据分析展示</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 右侧注册表单 -->
      <div class="register-right">
        <div class="form-container">
          <h2 class="form-title">创建账户</h2>
          <p class="form-subtitle">注册并开始使用智能物流系统</p>

          <el-form
            ref="registerFormRef"
            :model="registerForm"
            :rules="registerRules"
            label-width="0"
            class="register-form"
          >
            <el-form-item prop="username">
              <el-input
                v-model="registerForm.username"
                placeholder="请输入用户名"
                prefix-icon="el-icon-user"
                size="large"
                clearable
              />
            </el-form-item>

            <el-form-item prop="email">
              <el-input
                v-model="registerForm.email"
                placeholder="请输入邮箱"
                prefix-icon="el-icon-message"
                size="large"
                clearable
              />
            </el-form-item>

            <el-form-item prop="phone">
              <el-input
                v-model="registerForm.phone"
                placeholder="请输入手机号"
                prefix-icon="el-icon-phone"
                size="large"
                clearable
              />
            </el-form-item>

            <el-form-item prop="password">
              <el-input
                v-model="registerForm.password"
                type="password"
                placeholder="请输入密码"
                prefix-icon="el-icon-lock"
                size="large"
                show-password
              />
            </el-form-item>

            <el-form-item prop="confirmPassword">
              <el-input
                v-model="registerForm.confirmPassword"
                type="password"
                placeholder="请确认密码"
                prefix-icon="el-icon-lock"
                size="large"
                show-password
              />
            </el-form-item>

            <el-form-item prop="role">
              <el-select
                v-model="registerForm.role"
                placeholder="请选择角色"
                class="role-select"
                size="large"
              >
                <el-option label="配送员" value="courier" />
                <el-option label="调度员" value="dispatcher" />
                <el-option label="管理员" value="admin" />
                <el-option label="物流经理" value="manager" />
              </el-select>
            </el-form-item>

            <el-form-item prop="company">
              <el-input
                v-model="registerForm.company"
                placeholder="请输入公司名称（可选）"
                prefix-icon="el-icon-office-building"
                size="large"
              />
            </el-form-item>

            <el-form-item prop="agreement">
              <el-checkbox v-model="registerForm.agreement">
                我已阅读并同意
                <el-link type="primary" :underline="false">《用户协议》</el-link>
                和
                <el-link type="primary" :underline="false">《隐私政策》</el-link>
              </el-checkbox>
            </el-form-item>

            <el-form-item>
              <el-button
                type="primary"
                class="register-btn"
                size="large"
                :loading="loading"
                @click="handleRegister"
              >
                {{ loading ? '注册中...' : '立即注册' }}
              </el-button>
            </el-form-item>

            <div class="login-link">
              已有账号？
              <router-link to="/login" class="link-text">立即登录</router-link>
            </div>
          </el-form>
        </div>
      </div>
    </div>

    <!-- 进度条 -->
    <div v-if="loading" class="progress-overlay">
      <div class="progress-content">
        <el-progress type="circle" :percentage="progress" />
        <p class="progress-text">正在创建账户...</p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { register } from '@/api/modules/auth'
import { validateEmail, validatePhone } from '@/utils/validate'

const router = useRouter()
const registerFormRef = ref()
const loading = ref(false)
const progress = ref(0)

// 注册表单数据
const registerForm = reactive({
  username: '',
  email: '',
  phone: '',
  password: '',
  confirmPassword: '',
  role: 'courier',
  company: '',
  agreement: false
})

// 验证规则
const validateUsername = (rule, value, callback) => {
  if (!value) {
    callback(new Error('请输入用户名'))
  } else if (value.length < 3) {
    callback(new Error('用户名长度至少3个字符'))
  } else if (value.length > 20) {
    callback(new Error('用户名长度不能超过20个字符'))
  } else {
    callback()
  }
}

const validateEmailRule = (rule, value, callback) => {
  if (!value) {
    callback(new Error('请输入邮箱'))
  } else if (!validateEmail(value)) {
    callback(new Error('请输入正确的邮箱格式'))
  } else {
    callback()
  }
}

const validatePhoneRule = (rule, value, callback) => {
  if (!value) {
    callback(new Error('请输入手机号'))
  } else if (!validatePhone(value)) {
    callback(new Error('请输入正确的手机号格式'))
  } else {
    callback()
  }
}

const validatePassword = (rule, value, callback) => {
  if (!value) {
    callback(new Error('请输入密码'))
  } else if (value.length < 6) {
    callback(new Error('密码长度至少6位'))
  } else if (!/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).+$/.test(value)) {
    callback(new Error('密码必须包含大小写字母和数字'))
  } else {
    callback()
  }
}

const validateConfirmPassword = (rule, value, callback) => {
  if (!value) {
    callback(new Error('请确认密码'))
  } else if (value !== registerForm.password) {
    callback(new Error('两次输入密码不一致'))
  } else {
    callback()
  }
}

const validateAgreement = (rule, value, callback) => {
  if (!value) {
    callback(new Error('请阅读并同意用户协议'))
  } else {
    callback()
  }
}

const registerRules = {
  username: [
    { validator: validateUsername, trigger: 'blur' }
  ],
  email: [
    { validator: validateEmailRule, trigger: 'blur' }
  ],
  phone: [
    { validator: validatePhoneRule, trigger: 'blur' }
  ],
  password: [
    { validator: validatePassword, trigger: 'blur' }
  ],
  confirmPassword: [
    { validator: validateConfirmPassword, trigger: 'blur' }
  ],
  role: [
    { required: true, message: '请选择角色', trigger: 'change' }
  ],
  agreement: [
    { validator: validateAgreement, trigger: 'change' }
  ]
}

// 模拟进度条
const simulateProgress = () => {
  progress.value = 0
  const interval = setInterval(() => {
    if (progress.value < 90) {
      progress.value += 10
    } else {
      clearInterval(interval)
    }
  }, 100)
}

// 处理注册
const handleRegister = async () => {
  try {
    await registerFormRef.value.validate()
    
    if (!registerForm.agreement) {
      ElMessage.error('请阅读并同意用户协议')
      return
    }

    loading.value = true
    simulateProgress()

    // 调用注册API
    const response = await register({
      username: registerForm.username,
      email: registerForm.email,
      phone: registerForm.phone,
      password: registerForm.password,
      role: registerForm.role,
      company: registerForm.company
    })

    progress.value = 100
    
    // 注册成功
    ElMessage.success({
      message: '注册成功！',
      duration: 2000
    })

    // 延迟跳转到登录页面
    setTimeout(() => {
      router.push({
        path: '/login',
        query: {
          email: registerForm.email,
          registered: true
        }
      })
    }, 1000)

  } catch (error) {
    console.error('注册失败:', error)
    
    if (error.response) {
      switch (error.response.status) {
        case 400:
          ElMessage.error(error.response.data.message || '请求参数错误')
          break
        case 409:
          ElMessage.error('用户名或邮箱已存在')
          break
        default:
          ElMessage.error('注册失败，请稍后重试')
      }
    } else {
      ElMessage.error('网络错误，请检查连接')
    }
  } finally {
    loading.value = false
    progress.value = 0
  }
}
</script>

<style scoped lang="scss">
.register-container {
  width: 100vw;
  height: 100vh;
  background: linear-gradient(135deg, #1a237e 0%, #283593 50%, #3949ab 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  position: relative;

  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: linear-gradient(135deg, rgba(33, 150, 243, 0.08) 0%, rgba(25, 118, 210, 0.12) 100%);
    background-size: cover;
    opacity: 1;
  }
}

.register-wrapper {
  width: 1200px;
  height: 720px;
  background: rgba(255, 255, 255, 0.95);
  border-radius: 24px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
  display: flex;
  overflow: hidden;
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.2);
}

.register-left {
  flex: 1;
  background: linear-gradient(135deg, #2196f3 0%, #1976d2 100%);
  padding: 40px;
  color: white;
  position: relative;
  overflow: hidden;

  &::after {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: linear-gradient(45deg, transparent 30%, rgba(255, 255, 255, 0.1) 50%, transparent 70%);
    animation: shine 3s infinite linear;
  }
}

.logo-area {
  display: flex;
  align-items: center;
  margin-bottom: 40px;
}

.logo {
  display: flex;
  align-items: center;
  font-size: 28px;
  font-weight: bold;

  .el-icon-truck {
    font-size: 36px;
    margin-right: 12px;
    background: rgba(255, 255, 255, 0.2);
    padding: 8px;
    border-radius: 12px;
  }
}

.logo-text {
  background: linear-gradient(45deg, #fff, #e3f2fd);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  font-size: 24px;
}

.left-content {
  height: calc(100% - 80px);
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.slogan {
  font-size: 42px;
  font-weight: bold;
  margin-bottom: 20px;
  line-height: 1.2;
  background: linear-gradient(45deg, #fff 30%, #bbdefb 70%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.description {
  font-size: 18px;
  color: rgba(255, 255, 255, 0.8);
  margin-bottom: 60px;
}

.features {
  .feature-item {
    display: flex;
    align-items: center;
    margin-bottom: 30px;
    padding: 15px;
    background: rgba(255, 255, 255, 0.1);
    border-radius: 16px;
    transition: all 0.3s ease;

    &:hover {
      background: rgba(255, 255, 255, 0.2);
      transform: translateX(10px);
    }

    .feature-icon {
      font-size: 32px;
      margin-right: 20px;
      background: rgba(255, 255, 255, 0.2);
      padding: 12px;
      border-radius: 12px;
    }

    h4 {
      font-size: 18px;
      margin-bottom: 5px;
      font-weight: 600;
    }

    p {
      font-size: 14px;
      color: rgba(255, 255, 255, 0.7);
    }
  }
}

.register-right {
  flex: 1;
  padding: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.form-container {
  width: 100%;
  max-width: 400px;
}

.form-title {
  font-size: 32px;
  font-weight: bold;
  color: #1a237e;
  margin-bottom: 8px;
  text-align: center;
}

.form-subtitle {
  color: #666;
  text-align: center;
  margin-bottom: 40px;
  font-size: 14px;
}

.register-form {
  :deep(.el-form-item) {
    margin-bottom: 24px;
  }

  :deep(.el-input__wrapper) {
    border-radius: 12px;
    border: 2px solid #e0e0e0;
    transition: all 0.3s ease;
    box-shadow: none;

    &:hover {
      border-color: #2196f3;
    }

    &.is-focus {
      border-color: #1976d2;
      box-shadow: 0 0 0 2px rgba(33, 150, 243, 0.1);
    }
  }

  :deep(.el-select) {
    width: 100%;
  }

  :deep(.role-select .el-input__wrapper) {
    border-radius: 12px;
  }
}

.register-btn {
  width: 100%;
  background: linear-gradient(135deg, #2196f3 0%, #1976d2 100%);
  border: none;
  border-radius: 12px;
  font-size: 16px;
  font-weight: 600;
  height: 48px;
  transition: all 0.3s ease;

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 8px 20px rgba(33, 150, 243, 0.3);
  }

  &:active {
    transform: translateY(0);
  }
}

.login-link {
  text-align: center;
  color: #666;
  font-size: 14px;
  margin-top: 20px;

  .link-text {
    color: #2196f3;
    text-decoration: none;
    font-weight: 600;
    margin-left: 4px;
    transition: color 0.3s ease;

    &:hover {
      color: #1976d2;
      text-decoration: underline;
    }
  }
}

.progress-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;
  backdrop-filter: blur(4px);
}

.progress-content {
  background: white;
  padding: 40px;
  border-radius: 20px;
  text-align: center;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.2);
}

.progress-text {
  margin-top: 20px;
  color: #666;
  font-size: 16px;
}

@keyframes shine {
  0% {
    transform: translateX(-100%);
  }
  100% {
    transform: translateX(100%);
  }
}

// 响应式设计
@media (max-width: 992px) {
  .register-wrapper {
    width: 95%;
    height: auto;
    flex-direction: column;
  }

  .register-left {
    padding: 30px;
    height: 300px;
  }

  .slogan {
    font-size: 32px;
  }

  .feature-item {
    padding: 10px;
  }
}
</style>