<template>
  <div class="login-container">
    <div class="login-card">
      <div class="login-header">
        <h1 class="app-title">📚 图书风云榜</h1>
        <p class="app-subtitle">发现好书，分享阅读</p>
      </div>
      
      <div class="tabs">
        <button 
          class="tab-button" 
          :class="{ active: activeTab === 'login' }"
          @click="activeTab = 'login'"
        >
          登录
        </button>
        <button 
          class="tab-button" 
          :class="{ active: activeTab === 'register' }"
          @click="activeTab = 'register'"
        >
          注册
        </button>
      </div>
      
      <!-- 登录表单 -->
      <form v-if="activeTab === 'login'" @submit.prevent="handleLogin" class="auth-form">
        <div class="form-group">
          <input
            v-model="loginForm.username"
            type="text"
            placeholder="用户名"
            class="form-input"
            required
          />
        </div>
        <div class="form-group">
          <input
            v-model="loginForm.password"
            type="password"
            placeholder="密码"
            class="form-input"
            required
          />
        </div>
        <button type="submit" class="submit-button" :disabled="loginLoading">
          {{ loginLoading ? '登录中...' : '登录' }}
        </button>
      </form>
      
      <!-- 注册表单 -->
      <form v-if="activeTab === 'register'" @submit.prevent="handleRegister" class="auth-form">
        <div class="form-group">
          <input
            v-model="registerForm.username"
            type="text"
            placeholder="用户名"
            class="form-input"
            required
          />
        </div>
        <div class="form-group">
          <input
            v-model="registerForm.email"
            type="email"
            placeholder="邮箱"
            class="form-input"
            required
          />
        </div>
        <div class="form-group">
          <input
            v-model="registerForm.password"
            type="password"
            placeholder="密码"
            class="form-input"
            required
          />
        </div>
        <div class="form-group">
          <input
            v-model="registerForm.confirmPassword"
            type="password"
            placeholder="确认密码"
            class="form-input"
            required
          />
        </div>
        <button type="submit" class="submit-button" :disabled="registerLoading">
          {{ registerLoading ? '注册中...' : '注册' }}
        </button>
      </form>
      
      <!-- 消息提示 -->
      <div v-if="message" class="message" :class="messageType">
        {{ message }}
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { login, register } from '../utils/auth'

const router = useRouter()

const activeTab = ref('login')
const message = ref('')
const messageType = ref('')
const loginLoading = ref(false)
const registerLoading = ref(false)

const loginForm = ref({
  username: '',
  password: ''
})

const registerForm = ref({
  username: '',
  email: '',
  password: '',
  confirmPassword: ''
})

const showMessage = (msg, type = 'error') => {
  message.value = msg
  messageType.value = type
  setTimeout(() => {
    message.value = ''
  }, 3000)
}

const handleLogin = async () => {
  if (!loginForm.value.username || !loginForm.value.password) {
    showMessage('请填写用户名和密码')
    return
  }
  
  loginLoading.value = true
  const result = login(loginForm.value.username, loginForm.value.password)
  
  if (result.success) {
    showMessage(result.message, 'success')
    setTimeout(() => {
      router.push('/')
    }, 1000)
  } else {
    showMessage(result.message)
  }
  
  loginLoading.value = false
}

const handleRegister = async () => {
  const { username, email, password, confirmPassword } = registerForm.value
  
  if (!username || !email || !password || !confirmPassword) {
    showMessage('请填写所有字段')
    return
  }
  
  if (password !== confirmPassword) {
    showMessage('两次输入的密码不一致')
    return
  }
  
  if (password.length < 6) {
    showMessage('密码长度至少6位')
    return
  }
  
  registerLoading.value = true
  const result = register(username, email, password)
  
  if (result.success) {
    showMessage(result.message, 'success')
    setTimeout(() => {
      activeTab.value = 'login'
      registerForm.value = { username: '', email: '', password: '', confirmPassword: '' }
    }, 1500)
  } else {
    showMessage(result.message)
  }
  
  registerLoading.value = false
}
</script>

<style scoped>
.login-container {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
}

.login-card {
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  border-radius: 20px;
  padding: 40px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
  max-width: 400px;
  width: 100%;
}

.login-header {
  text-align: center;
  margin-bottom: 30px;
}

.app-title {
  font-size: 2rem;
  font-weight: bold;
  color: #303133;
  margin: 0 0 10px 0;
}

.app-subtitle {
  color: #909399;
  font-size: 14px;
  margin: 0;
}

.tabs {
  display: flex;
  margin-bottom: 30px;
  border-bottom: 1px solid #e4e7ed;
}

.tab-button {
  flex: 1;
  padding: 12px;
  border: none;
  background: none;
  cursor: pointer;
  font-size: 16px;
  color: #909399;
  border-bottom: 2px solid transparent;
  transition: all 0.3s ease;
}

.tab-button.active {
  color: #409eff;
  border-bottom-color: #409eff;
}

.auth-form {
  margin-bottom: 20px;
}

.form-group {
  margin-bottom: 20px;
}

.form-input {
  width: 100%;
  padding: 15px;
  border: 1px solid #dcdfe6;
  border-radius: 8px;
  font-size: 14px;
  transition: all 0.3s ease;
}

.form-input:focus {
  outline: none;
  border-color: #409eff;
  box-shadow: 0 0 0 2px rgba(64, 158, 255, 0.2);
}

.submit-button {
  width: 100%;
  padding: 15px;
  background: linear-gradient(135deg, #409eff, #66b1ff);
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 16px;
  font-weight: bold;
  cursor: pointer;
  transition: all 0.3s ease;
}

.submit-button:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 5px 15px rgba(64, 158, 255, 0.3);
}

.submit-button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.message {
  padding: 12px;
  border-radius: 8px;
  text-align: center;
  font-size: 14px;
}

.message.error {
  background: #fef0f0;
  color: #f56c6c;
  border: 1px solid #fbc4c4;
}

.message.success {
  background: #f0f9ff;
  color: #67c23a;
  border: 1px solid #c2e7b0;
}
</style>