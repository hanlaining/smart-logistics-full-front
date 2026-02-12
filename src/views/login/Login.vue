<template>
  <div class="login-container">
    <div class="login-bg">
      <div class="login-left">
        <div class="login-title">
          <h1>智能物流配送管理系统</h1>
          <p>Intelligent Logistics Distribution Management System</p>
        </div>
        <div class="login-features">
          <div class="feature-item">
            <el-icon><Location /></el-icon>
            <span>实时轨迹追踪</span>
          </div>
          <div class="feature-item">
            <el-icon><TrendCharts /></el-icon>
            <span>智能调度优化</span>
          </div>
          <div class="feature-item">
            <el-icon><DataAnalysis /></el-icon>
            <span>数据可视化分析</span>
          </div>
          <div class="feature-item">
            <el-icon><Bell /></el-icon>
            <span>实时状态监控</span>
          </div>
        </div>
      </div>
      <div class="login-right">
        <el-card class="login-card">
          <div class="login-header">
            <h2>用户登录</h2>
            <p>欢迎使用智能物流系统</p>
          </div>
          
          <el-form
            ref="loginFormRef"
            :model="loginForm"
            :rules="loginRules"
            class="login-form"
            @keyup.enter="handleLogin"
          >
            <el-form-item prop="username">
              <el-input
                v-model="loginForm.username"
                placeholder="请输入用户名"
                size="large"
                :prefix-icon="User"
              />
            </el-form-item>
            
            <el-form-item prop="password">
              <el-input
                v-model="loginForm.password"
                type="password"
                placeholder="请输入密码"
                size="large"
                :prefix-icon="Lock"
                show-password
              />
            </el-form-item>
            
            <el-form-item prop="code">
              <div class="code-input">
                <el-input
                  v-model="loginForm.code"
                  placeholder="请输入验证码"
                  size="large"
                  :prefix-icon="Key"
                  class="code-input-field"
                  :disabled="loading"
                  maxlength="4"
                  @input="handleCodeInput"
                />
                <div class="code-image" @click="refreshCode">
                  <img :src="codeImage" alt="验证码" :title="codeHint">
                  <div class="code-refresh">
                    <el-icon><Refresh /></el-icon>
                  </div>
                </div>
              </div>
              <div class="code-hint" v-if="showCodeHint">
                <el-icon><InfoFilled /></el-icon>
                <span>提示：验证码为 {{ realCaptchaCode }}</span>
              </div>
            </el-form-item>
            
            <el-form-item>
              <el-checkbox v-model="loginForm.remember">记住密码</el-checkbox>
              <el-button type="primary" link @click="showForgetDialog">忘记密码？</el-button>
            </el-form-item>
            
            <el-form-item>
              <el-button
                type="primary"
                size="large"
                :loading="loading"
                @click="handleLogin"
                class="login-button"
              >
                登录
              </el-button>
            </el-form-item>
            
            <!-- 开发环境快捷登录 -->
            <el-form-item v-if="isDev">
              <div class="quick-login">
                <el-divider>开发环境快捷登录</el-divider>
                <div class="quick-users">
                  <el-button 
                    v-for="user in mockUsers" 
                    :key="user.username"
                    size="small" 
                    @click="quickLogin(user)"
                    :type="user.role === 'admin' ? 'success' : 'default'"
                  >
                    {{ user.name }} ({{ user.username }})
                  </el-button>
                </div>
              </div>
            </el-form-item>
          </el-form>
          
          <div class="login-footer">
            <p>技术支持：计算机科学与技术学院</p>
            <p>© 2024 智能物流系统</p>
          </div>
        </el-card>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useStore } from 'vuex'
import { ElMessage, ElMessageBox } from 'element-plus'
import { 
  User, Lock, Key, Location, TrendCharts, 
  DataAnalysis, Bell, Refresh, InfoFilled 
} from '@element-plus/icons-vue'

const router = useRouter()
const route = useRoute()
const store = useStore()

// Refs
const loginFormRef = ref()
const loading = ref(false)
const codeImage = ref('')
const realCaptchaCode = ref('') // 存储真实的验证码
const codeInputTimer = ref(null)
const showCodeHint = ref(false)

// 表单数据
const loginForm = reactive({
  username: '',
  password: '',
  code: '',
  remember: false
})

// 开发环境快捷用户
const mockUsers = [
  { username: 'admin', password: '123456', name: '管理员', role: 'admin' },
  { username: 'dispatcher', password: '123456', name: '调度员', role: 'dispatcher' },
  { username: 'courier', password: '123456', name: '配送员', role: 'courier' },
  { username: 'viewer', password: '123456', name: '观察员', role: 'viewer' }
]

// 计算属性
const isDev = computed(() => import.meta.env.MODE === 'development')
const codeHint = computed(() => `点击刷新验证码 (${realCaptchaCode.value})`)

// 表单验证规则
const loginRules = {
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' },
    { min: 3, max: 20, message: '长度在 3 到 20 个字符', trigger: 'blur' }
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, max: 20, message: '长度在 6 到 20 个字符', trigger: 'blur' }
  ],
  code: [
    { 
      required: true, 
      message: '请输入验证码', 
      trigger: 'blur' 
    },
    { 
      len: 4, 
      message: '验证码必须为4位', 
      trigger: 'blur' 
    },
    {
      // 自定义验证码校验
      validator: (rule, value, callback) => {
        if (!value) {
          callback(new Error('请输入验证码'))
        } else if (value.length !== 4) {
          callback(new Error('验证码必须为4位'))
        } else if (!isValidCaptchaCode(value)) {
          callback(new Error('验证码格式不正确（只能包含字母和数字）'))
        } else {
          callback()
        }
      },
      trigger: 'blur'
    }
  ]
}

// 验证码工具函数
class CaptchaGenerator {
  constructor() {
    this.chars = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ' // 去掉了容易混淆的字符
    this.codeLength = 4
  }
  
  generateCode() {
    let code = ''
    for (let i = 0; i < this.codeLength; i++) {
      code += this.chars.charAt(Math.floor(Math.random() * this.chars.length))
    }
    return code
  }
  
  createImage(code) {
    const canvas = document.createElement('canvas')
    canvas.width = 120
    canvas.height = 40
    const ctx = canvas.getContext('2d')
    
    // 1. 绘制背景（科技蓝渐变）
    const gradient = ctx.createLinearGradient(0, 0, 120, 40)
    gradient.addColorStop(0, '#f0f7ff')
    gradient.addColorStop(1, '#e1f0ff')
    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, 120, 40)
    
    // 2. 绘制干扰线
    for (let i = 0; i < 3; i++) {
      ctx.strokeStyle = `rgba(64, 158, 255, ${0.2 + Math.random() * 0.2})`
      ctx.lineWidth = 0.8
      ctx.beginPath()
      ctx.moveTo(Math.random() * 120, Math.random() * 40)
      ctx.lineTo(Math.random() * 120, Math.random() * 40)
      ctx.stroke()
    }
    
    // 3. 绘制干扰点
    for (let i = 0; i < 30; i++) {
      ctx.fillStyle = `rgba(100, 149, 237, ${0.3})`
      ctx.beginPath()
      ctx.arc(Math.random() * 120, Math.random() * 40, 0.8, 0, Math.PI * 2)
      ctx.fill()
    }
    
    // 4. 绘制验证码文字
    const chars = code.split('')
    for (let i = 0; i < chars.length; i++) {
      ctx.save()
      
      // 位置和轻微旋转
      const x = 25 + i * 30
      const y = 25
      const rotate = (Math.random() - 0.5) * 15
      
      ctx.translate(x, y)
      ctx.rotate((rotate * Math.PI) / 180)
      
      // 设置字体
      ctx.font = `bold 24px "Segoe UI", Arial, sans-serif`
      
      // 文字渐变
      const textGradient = ctx.createLinearGradient(-10, -10, 10, 10)
      textGradient.addColorStop(0, '#1e40af')
      textGradient.addColorStop(1, '#3b82f6')
      ctx.fillStyle = textGradient
      
      // 文字阴影
      ctx.shadowColor = 'rgba(0, 0, 0, 0.1)'
      ctx.shadowBlur = 2
      ctx.shadowOffsetX = 1
      ctx.shadowOffsetY = 1
      
      // 绘制文字
      ctx.fillText(chars[i], -10, 8)
      ctx.restore()
    }
    
    // 5. 添加边框
    ctx.strokeStyle = '#cbd5e1'
    ctx.lineWidth = 1
    ctx.strokeRect(0.5, 0.5, 119, 39)
    
    return canvas.toDataURL('image/png')
  }
  
  getCaptcha() {
    const code = this.generateCode()
    const image = this.createImage(code)
    return { code, image }
  }
}

// 验证码生成器实例
const captchaGen = new CaptchaGenerator()

// 生成验证码
const refreshCode = () => {
  const { code, image } = captchaGen.getCaptcha()
  realCaptchaCode.value = code
  codeImage.value = image
  showCodeHint.value = false
  
  // 开发环境下显示验证码提示（2秒后消失）
  if (isDev.value) {
    showCodeHint.value = true
    setTimeout(() => {
      showCodeHint.value = false
    }, 2000)
  }
}

// 验证码格式校验
const isValidCaptchaCode = (code) => {
  return /^[A-Z0-9]{4}$/.test(code.toUpperCase())
}

// 验证码输入处理
const handleCodeInput = () => {
  // 自动转为大写
  if (loginForm.code) {
    loginForm.code = loginForm.code.toUpperCase()
  }
  
  // 清除之前的定时器
  if (codeInputTimer.value) {
    clearTimeout(codeInputTimer.value)
  }
  
  // 输入4位后自动校验
  if (loginForm.code.length === 4) {
    codeInputTimer.value = setTimeout(() => {
      if (loginFormRef.value) {
        loginFormRef.value.validateField('code')
      }
    }, 500)
  }
}

// 快捷登录
const quickLogin = (user) => {
  ElMessageBox.confirm(
    `将以 ${user.name} 身份登录，密码为 123456`,
    '快捷登录',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'info'
    }
  ).then(() => {
    loginForm.username = user.username
    loginForm.password = user.password
    loginForm.code = realCaptchaCode.value // 自动填充验证码
    
    // 自动触发登录
    setTimeout(() => {
      handleLogin()
    }, 100)
  })
}

// 处理登录
const handleLogin = async () => {
  if (!loginFormRef.value) return
  
  try {
    // 表单验证
    const valid = await loginFormRef.value.validate()
    if (!valid) {
      ElMessage.warning('请正确填写表单信息')
      return
    }
    
    // 开发环境下跳过验证码校验（可选）
    let shouldCheckCaptcha = true
    if (isDev.value) {
      console.log('🎭 开发环境：真实验证码为', realCaptchaCode.value)
      // 可以选择跳过验证码校验
      // shouldCheckCaptcha = false
    }
    
    // 验证码校验（前端校验）
    if (shouldCheckCaptcha && loginForm.code.toUpperCase() !== realCaptchaCode.value) {
      ElMessage.error('验证码错误，请重新输入')
      refreshCode()
      return
    }
    
    loading.value = true
    
    // 调用登录action
    await store.dispatch('auth/login', {
      username: loginForm.username,
      password: loginForm.password,
      code: loginForm.code
    })
    
    // 记住密码
    if (loginForm.remember) {
      localStorage.setItem('savedUsername', loginForm.username)
      localStorage.setItem('savedPassword', loginForm.password)
    } else {
      localStorage.removeItem('savedUsername')
      localStorage.removeItem('savedPassword')
    }
    
    ElMessage.success('登录成功')
    
    // ✅ 现在可以安全跳转到 /dashboard
    const redirect = route.query.redirect || '/dashboard'
    console.log('🎯 跳转到:', redirect)
    
    await router.push(redirect)
    
  } catch (error) {
    console.error('登录失败:', error)
    // 登录失败时刷新验证码
    refreshCode()
    
    // 错误处理
    if (error.message.includes('验证码')) {
      ElMessage.error('验证码错误')
    } else if (error.message.includes('用户名') || error.message.includes('密码')) {
      ElMessage.error('用户名或密码错误')
    } else {
      ElMessage.error(error.message || '登录失败，请重试')
    }
  } finally {
    loading.value = false
  }
}

// 忘记密码
const showForgetDialog = () => {
  ElMessageBox.alert(
    '请联系系统管理员重置密码\n管理员邮箱：admin@logistics.com\n技术支持电话：400-123-4567',
    '忘记密码',
    {
      confirmButtonText: '确定',
      type: 'info'
    }
  )
}

// 页面加载
onMounted(() => {
  // 生成初始验证码
  refreshCode()
  
  // 检查记住的密码
  const savedUsername = localStorage.getItem('savedUsername')
  const savedPassword = localStorage.getItem('savedPassword')
  if (savedUsername && savedPassword) {
    loginForm.username = savedUsername
    loginForm.password = savedPassword
    loginForm.remember = true
  }
  
  // 开发环境提示
  if (isDev.value) {
    console.log('🔧 开发环境：快捷登录可用')
    console.log('🔧 当前验证码：', realCaptchaCode.value)
  }
})
</script>

<style lang="scss" scoped>
.login-container {
  height: 100vh;
  background: linear-gradient(135deg, #1a237e 0%, #283593 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}

.login-bg {
  width: 1200px;
  height: 700px;
  background: rgba(255, 255, 255, 0.95);
  border-radius: 20px;
  display: flex;
  overflow: hidden;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
}

.login-left {
  flex: 1;
  background: linear-gradient(135deg, #1a237e 0%, #283593 100%);
  color: white;
  padding: 60px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  
  .login-title {
    h1 {
      font-size: 36px;
      margin-bottom: 20px;
      font-weight: bold;
      text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.3);
    }
    
    p {
      font-size: 16px;
      opacity: 0.9;
    }
  }
  
  .login-features {
    margin-top: 60px;
    
    .feature-item {
      display: flex;
      align-items: center;
      margin-bottom: 30px;
      font-size: 18px;
      
      .el-icon {
        font-size: 24px;
        margin-right: 15px;
        background: rgba(255, 255, 255, 0.2);
        padding: 10px;
        border-radius: 50%;
      }
    }
  }
}

.login-right {
  flex: 1;
  padding: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  
  .login-card {
    width: 100%;
    max-width: 400px;
    border: none;
    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
    
    .login-header {
      text-align: center;
      margin-bottom: 30px;
      
      h2 {
        color: #1a237e;
        margin-bottom: 10px;
        font-size: 28px;
      }
      
      p {
        color: #666;
        font-size: 14px;
      }
    }
    
    .login-form {
      .code-input {
        display: flex;
        gap: 10px;
        align-items: center;
        
        .code-input-field {
          flex: 1;
        }
        
        .code-image {
          position: relative;
          cursor: pointer;
          border: 1px solid #dcdfe6;
          border-radius: 6px;
          overflow: hidden;
          transition: all 0.3s;
          
          &:hover {
            border-color: #409EFF;
            box-shadow: 0 2px 8px rgba(64, 158, 255, 0.2);
            
            .code-refresh {
              opacity: 1;
            }
          }
          
          img {
            width: 100px;
            height: 40px;
            display: block;
          }
          
          .code-refresh {
            position: absolute;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background: rgba(0, 0, 0, 0.5);
            display: flex;
            align-items: center;
            justify-content: center;
            opacity: 0;
            transition: opacity 0.3s;
            
            .el-icon {
              color: white;
              font-size: 20px;
            }
          }
        }
      }
      
      .code-hint {
        margin-top: 8px;
        font-size: 12px;
        color: #67C23A;
        display: flex;
        align-items: center;
        gap: 6px;
        
        .el-icon {
          font-size: 14px;
        }
      }
      
      .quick-login {
        width: 100%;
        
        .el-divider {
          margin: 20px 0;
        }
        
        .quick-users {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
          justify-content: center;
          
          .el-button {
            margin: 2px;
          }
        }
      }
      
      .login-button {
        width: 100%;
        background: linear-gradient(135deg, #1a237e 0%, #283593 100%);
        border: none;
        height: 48px;
        font-size: 16px;
        margin-top: 10px;
        transition: all 0.3s;
        
        &:hover {
          transform: translateY(-2px);
          box-shadow: 0 5px 15px rgba(26, 35, 126, 0.3);
        }
        
        &:active {
          transform: translateY(0);
        }
      }
    }
    
    .login-footer {
      text-align: center;
      margin-top: 30px;
      padding-top: 20px;
      border-top: 1px solid #eee;
      
      p {
        color: #999;
        font-size: 12px;
        margin: 5px 0;
      }
    }
  }
}

@media (max-width: 992px) {
  .login-bg {
    flex-direction: column;
    height: auto;
    width: 90%;
    margin: 20px;
  }
  
  .login-left {
    padding: 40px 20px;
    text-align: center;
    
    .login-features {
      margin-top: 30px;
    }
  }
  
  .login-right {
    padding: 20px;
  }
}

@media (max-width: 768px) {
  .login-container {
    align-items: flex-start;
    padding-top: 20px;
  }
  
  .login-bg {
    width: 95%;
  }
  
  .login-left {
    .login-title h1 {
      font-size: 24px;
    }
  }
  
  .code-input {
    flex-direction: column;
    
    .code-image {
      width: 100%;
      margin-top: 10px;
      
      img {
        width: 100%;
        height: 50px;
      }
    }
  }
}
</style>