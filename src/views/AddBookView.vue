<template>
  <div class="add-book-container">
    <div class="add-book-card">
      <div class="header">
        <h1>添加新图书</h1>
        <button class="back-button" @click="$router.go(-1)">
          ← 返回排行榜
        </button>
      </div>
      
      <form @submit.prevent="handleSubmit" class="book-form">
        <div class="form-row">
          <div class="form-group">
            <label>书名 *</label>
            <input
              v-model="bookForm.title"
              type="text"
              placeholder="请输入书名"
              class="form-input"
              required
            />
          </div>
          
          <div class="form-group">
            <label>作者 *</label>
            <input
              v-model="bookForm.author"
              type="text"
              placeholder="请输入作者"
              class="form-input"
              required
            />
          </div>
        </div>
        
        <div class="form-row">
          <div class="form-group">
            <label>类型 *</label>
            <select v-model="bookForm.genre" class="form-input" required>
              <option value="">请选择类型</option>
              <option value="文学">文学</option>
              <option value="历史">历史</option>
              <option value="科幻">科幻</option>
              <option value="技术">技术</option>
              <option value="哲学">哲学</option>
              <option value="经济">经济</option>
              <option value="艺术">艺术</option>
              <option value="传记">传记</option>
              <option value="教育">教育</option>
              <option value="其他">其他</option>
            </select>
          </div>
          
          <div class="form-group">
            <label>封面图片URL</label>
            <input
              v-model="bookForm.coverUrl"
              type="url"
              placeholder="https://example.com/cover.jpg"
              class="form-input"
            />
          </div>
        </div>
        
        <div class="form-row">
          <div class="form-group">
            <label>评分 (0-5)</label>
            <input
              v-model.number="bookForm.rating"
              type="number"
              min="0"
              max="5"
              step="0.1"
              placeholder="4.5"
              class="form-input"
            />
          </div>
          
          <div class="form-group">
            <label>出版日期</label>
            <input
              v-model="bookForm.publishDate"
              type="date"
              class="form-input"
            />
          </div>
        </div>
        
        <div class="form-group full-width">
          <label>图书描述 *</label>
          <textarea
            v-model="bookForm.description"
            placeholder="请输入图书的简要描述..."
            class="form-textarea"
            rows="4"
            required
          ></textarea>
        </div>
        
        <div class="form-actions">
          <button type="button" class="cancel-button" @click="$router.go(-1)">
            取消
          </button>
          <button type="submit" class="submit-button" :disabled="loading">
            {{ loading ? '添加中...' : '添加图书' }}
          </button>
        </div>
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
import { addBook } from '../utils/bookManager'
import { getCurrentUser } from '../utils/auth'

const router = useRouter()

const loading = ref(false)
const message = ref('')
const messageType = ref('')

const bookForm = ref({
  title: '',
  author: '',
  genre: '',
  coverUrl: '',
  rating: 0,
  publishDate: '',
  description: '',
  hot: 0
})

const showMessage = (msg, type = 'error') => {
  message.value = msg
  messageType.value = type
  setTimeout(() => {
    message.value = ''
  }, 3000)
}

const handleSubmit = async () => {
  const user = getCurrentUser()
  if (!user) {
    showMessage('请先登录')
    router.push('/login')
    return
  }
  
  // 验证必填字段
  if (!bookForm.value.title || !bookForm.value.author || !bookForm.value.genre || !bookForm.value.description) {
    showMessage('请填写所有必填字段')
    return
  }
  
  // 设置默认值
  if (!bookForm.value.coverUrl) {
    bookForm.value.coverUrl = `https://picsum.photos/seed/${bookForm.value.title}/200/300.jpg`
  }
  
  if (!bookForm.value.rating) {
    bookForm.value.rating = 0
  }
  
  if (!bookForm.value.publishDate) {
    bookForm.value.publishDate = new Date().toISOString().split('T')[0]
  }
  
  if (!bookForm.value.hot) {
    bookForm.value.hot = Math.floor(Math.random() * 1000) // 随机初始热度
  }
  
  loading.value = true
  
  try {
    const result = addBook(
      {
        ...bookForm.value,
        addedBy: user.id
      },
      user.id
    )
    
    if (result.success) {
      showMessage(result.message, 'success')
      setTimeout(() => {
        router.push('/')
      }, 1500)
    } else {
      showMessage(result.message)
    }
  } catch (error) {
    showMessage('添加图书失败，请重试')
  }
  
  loading.value = false
}
</script>

<style scoped>
.add-book-container {
  min-height: 100vh;
  padding: 20px;
  display: flex;
  align-items: flex-start;
  justify-content: center;
}

.add-book-card {
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  border-radius: 20px;
  padding: 30px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.2);
  max-width: 800px;
  width: 100%;
  margin-top: 20px;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 30px;
}

.header h1 {
  margin: 0;
  color: #303133;
}

.back-button {
  padding: 8px 16px;
  background: #f0f0f0;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.back-button:hover {
  background: #e0e0e0;
}

.book-form {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.form-group.full-width {
  grid-column: 1 / -1;
}

label {
  font-weight: 500;
  color: #303133;
  font-size: 14px;
}

.form-input, .form-textarea {
  padding: 12px;
  border: 1px solid #dcdfe6;
  border-radius: 8px;
  font-size: 14px;
  transition: all 0.3s ease;
  background: white;
}

.form-input:focus, .form-textarea:focus {
  outline: none;
  border-color: #409eff;
  box-shadow: 0 0 0 2px rgba(64, 158, 255, 0.2);
}

.form-textarea {
  resize: vertical;
  min-height: 100px;
}

.form-actions {
  display: flex;
  gap: 15px;
  justify-content: flex-end;
  margin-top: 20px;
}

.cancel-button {
  padding: 12px 24px;
  background: #f0f0f0;
  color: #606266;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.cancel-button:hover {
  background: #e0e0e0;
}

.submit-button {
  padding: 12px 24px;
  background: linear-gradient(135deg, #409eff, #66b1ff);
  color: white;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s ease;
  font-weight: 500;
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
  margin-top: 20px;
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

@media (max-width: 768px) {
  .form-row {
    grid-template-columns: 1fr;
  }
  
  .form-actions {
    flex-direction: column;
  }
  
  .header {
    flex-direction: column;
    gap: 15px;
    align-items: stretch;
  }
}
</style>