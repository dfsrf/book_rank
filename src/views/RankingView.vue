<template>
  <div class="ranking-container">
    <!-- 用户信息栏 -->
    <header class="header">
      <h1 class="title">📚 图书风云榜</h1>
      <div class="user-info" v-if="user">
        <div class="user-details">
          <span class="username">👤 {{ user.username }}</span>
          <span class="votes-info">🗳️ 今日投票：{{ user.votesToday }}/5</span>
        </div>
        <div class="user-actions">
          <button class="add-book-btn" @click="$router.push('/add-book')">
            ➕ 添加图书
          </button>
          <button class="logout-btn" @click="handleLogout">
            登出
          </button>
        </div>
      </div>
      <div v-else class="user-info">
        <button class="login-btn" @click="$router.push('/login')">
          登录/注册
        </button>
      </div>
    </header>

    <!-- 搜索和排序工具栏 -->
    <div class="toolbar">
      <input
        v-model="searchQuery"
        placeholder="搜索图书..."
        class="search-input"
      />
      
      <select v-model="sortBy" class="sort-select">
        <option value="rating">按评分排序</option>
        <option value="hot">按热度排序</option>
        <option value="votes">按投票数排序</option>
        <option value="publishDate">按时间排序</option>
      </select>
      
      <select v-model="filterBy" class="filter-select">
        <option value="all">全部图书</option>
        <option value="system">系统图书</option>
        <option value="user">用户添加</option>
        <option value="my-books" v-if="user">我添加的</option>
      </select>
    </div>

    <!-- 统计面板 -->
    <div class="stats-panel">
      <div class="stats-content">
        <div class="stat-item">
          <span class="stat-label">总图书数：</span>
          <span class="stat-value">{{ filteredBooks.length }}</span>
        </div>
        <div class="stat-item">
          <span class="stat-label">平均评分：</span>
          <span class="stat-value">{{ averageRating.toFixed(1) }}</span>
        </div>
        <div class="stat-item">
          <span class="stat-label">收藏总数：</span>
          <span class="stat-value">{{ totalFavorites }}</span>
        </div>
        <div class="stat-item" v-if="user">
          <span class="stat-label">今日投票：</span>
          <span class="stat-value">{{ user.votesToday }}/5</span>
        </div>
      </div>
    </div>

    <!-- 图书列表 -->
    <div class="book-list">
      <div
        v-for="(book, index) in sortedBooks"
        :key="book.id"
        class="book-card"
      >
        <!-- 排名徽章 -->
        <div class="rank-badge" :class="getRankClass(index + 1)">
          {{ index + 1 }}
        </div>
        
        <!-- 用户添加标识 -->
        <div v-if="book.addedBy" class="user-badge">
          👤 用户添加
        </div>
        
        <!-- 收藏按钮 -->
        <button
          class="favorite-btn"
          :class="{ 'is-favorite': favorites.includes(book.id) }"
          @click="toggleFavorite(book.id)"
        >
          {{ favorites.includes(book.id) ? '⭐' : '☆' }}
        </button>
        
        <!-- 投票按钮 -->
        <button
          v-if="user"
          class="vote-btn"
          :class="{ 'voted': book.userVoters?.includes(user.id), 'disabled': user.votesToday <= 0 }"
          @click="voteForBook(book)"
          :disabled="user.votesToday <= 0 || book.userVoters?.includes(user.id)"
        >
          👍 {{ book.votes || 0 }}
        </button>
        
        <!-- 删除按钮（仅对用户添加的图书） -->
        <button
          v-if="user && book.addedBy === user.id"
          class="delete-btn"
          @click="deleteBook(book)"
        >
          🗑️
        </button>
        
        <!-- 图书封面 -->
        <div class="book-cover">
          <img :src="book.coverUrl" :alt="book.title" />
        </div>
        
        <!-- 图书信息 -->
        <div class="book-info">
          <h3 class="book-title">{{ book.title }}</h3>
          <p class="book-author">作者：{{ book.author }}</p>
          <p class="book-genre">类型：{{ book.genre }}</p>
          
          <!-- 评分和热度 -->
          <div class="book-stats">
            <div class="rating">
              <span style="color: #ff9900;">★★★★★☆☆☆☆☆</span>
              <span>{{ book.rating }}</span>
            </div>
            <div class="hot">
              🔥 {{ formatHot(book.hot) }}
            </div>
            <div v-if="user" class="votes">
              👍 {{ book.votes || 0 }} 票
            </div>
          </div>
          
          <!-- 简短描述 -->
          <p class="book-description">{{ book.description }}</p>
          
          <!-- 出版日期 -->
          <p class="publish-date">
            📅 {{ formatDate(book.publishDate) }}
          </p>
        </div>
      </div>
    </div>
    
    <!-- 回到顶部按钮 -->
    <button 
      v-show="showBackToTop"
      class="back-to-top"
      @click="scrollToTop"
    >
      ⬆️
    </button>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import { getCurrentUser, logout, checkAndUpdateVotes, useVote } from '../utils/auth'
import { getUserBooks, voteForBook as voteForBookUtil, deleteUserBook as deleteUserBookUtil, getAllBooks } from '../utils/bookManager'

const router = useRouter()

const searchQuery = ref('')
const sortBy = ref('rating')
const filterBy = ref('all')
const favorites = ref([])
const user = ref(null)
const showBackToTop = ref(false)

// 获取所有图书（系统 + 用户添加）
const allBooks = ref(getAllBooks())

const loadAllBooks = () => {
  allBooks.value = getAllBooks()
}

onMounted(() => {
  // 加载图书数据
  loadAllBooks()
  
  // 强制滚动到页面顶部
  window.scrollTo(0, 0)
  
  // 检查用户登录状态
  user.value = checkAndUpdateVotes()
  
  // 恢复收藏状态
  const savedFavorites = localStorage.getItem('bookFavorites')
  if (savedFavorites) {
    favorites.value = JSON.parse(savedFavorites)
  }
  
  // 监听滚动事件
  window.addEventListener('scroll', handleScroll)
  
  // 确保页面在加载后滚动到顶部
  nextTick(() => {
    window.scrollTo(0, 0)
  })
})

onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll)
})

const handleScroll = () => {
  showBackToTop.value = window.scrollY > 300
}

const scrollToTop = () => {
  window.scrollTo({
    top: 0,
    behavior: 'smooth'
  })
}

// 过滤图书
const filteredBooks = computed(() => {
  let books = allBooks.value
  
  // 根据筛选条件过滤
  if (filterBy.value === 'system') {
    books = books.filter(book => !book.addedBy)
  } else if (filterBy.value === 'user') {
    books = books.filter(book => book.addedBy)
  } else if (filterBy.value === 'my-books' && user.value) {
    books = books.filter(book => book.addedBy === user.value.id)
  }
  
  // 搜索过滤
  if (searchQuery.value.trim()) {
    const query = searchQuery.value.toLowerCase()
    books = books.filter(book =>
      book.title.toLowerCase().includes(query) ||
      book.author.toLowerCase().includes(query) ||
      book.description.toLowerCase().includes(query) ||
      book.genre.toLowerCase().includes(query)
    )
  }
  
  return books
})

// 排序图书
const sortedBooks = computed(() => {
  const books = [...filteredBooks.value]
  
  switch (sortBy.value) {
    case 'rating':
      return books.sort((a, b) => b.rating - a.rating)
    case 'hot':
      return books.sort((a, b) => b.hot - a.hot)
    case 'votes':
      return books.sort((a, b) => (b.votes || 0) - (a.votes || 0))
    case 'publishDate':
      return books.sort((a, b) => new Date(b.publishDate).getTime() - new Date(a.publishDate).getTime())
    default:
      return books
  }
})

// 计算平均评分
const averageRating = computed(() => {
  if (sortedBooks.value.length === 0) return 0
  const total = sortedBooks.value.reduce((sum, book) => sum + book.rating, 0)
  return total / sortedBooks.value.length
})

// 计算收藏总数
const totalFavorites = computed(() => favorites.value.length)

// 根据排名获取样式类
const getRankClass = (rank) => {
  if (rank === 1) return 'rank-first'
  if (rank === 2) return 'rank-second'
  if (rank === 3) return 'rank-third'
  return 'rank-normal'
}

// 格式化热度数值
const formatHot = (hot) => {
  if (hot >= 10000) {
    return (hot / 10000).toFixed(1) + 'w'
  }
  return hot.toString()
}

// 格式化日期
const formatDate = (dateString) => {
  const date = new Date(dateString)
  return date.getFullYear() + '年'
}

// 切换收藏状态
const toggleFavorite = (bookId) => {
  const index = favorites.value.indexOf(bookId)
  if (index > -1) {
    favorites.value.splice(index, 1)
  } else {
    favorites.value.push(bookId)
  }
  localStorage.setItem('bookFavorites', JSON.stringify(favorites.value))
}

// 投票功能
const voteForBook = async (book) => {
  if (!user.value) {
    alert('请先登录')
    router.push('/login')
    return
  }
  
  if (user.value.votesToday <= 0) {
    alert('今日投票次数已用完，请明天再来')
    return
  }
  
  if (book.userVoters?.includes(user.value.id)) {
    alert('您已经为这本图书投过票了')
    return
  }
  
  // 先检查投票次数
  const voteResult = useVote(user.value)
  if (!voteResult.success) {
    alert(voteResult.message)
    return
  }
  
  // 更新用户信息
  user.value = voteResult.updatedUser
  
  // 给图书投票
  const result = voteForBookUtil(book.id, user.value.id)
  
  if (result.success) {
    alert(result.message)
    // 重新加载数据以触发响应式重新渲染
    loadAllBooks()
  } else {
    alert(result.message)
  }
}

// 删除图书
const deleteBook = async (book) => {
  if (!confirm(`确定要删除《${book.title}》吗？`)) {
    return
  }
  
  const result = deleteUserBookUtil(book.id, user.value.id)
  if (result.success) {
    alert(result.message)
    // 重新加载数据
    loadAllBooks()
  } else {
    alert(result.message)
  }
}

// 登出
const handleLogout = () => {
  logout()
  user.value = null
  router.push('/login')
}
</script>

<style scoped>
.ranking-container {
  width: 100%;
  max-width: 1400px;
  margin: 0 auto;
  padding: 20px;
  min-height: 100vh;
  position: relative;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 30px;
  background: rgba(255, 255, 255, 0.1);
  padding: 20px 30px;
  border-radius: 15px;
  backdrop-filter: blur(10px);
}

.title {
  font-size: 2.5rem;
  font-weight: bold;
  color: white;
  text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.3);
  margin: 0;
}

.user-info {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 10px;
}

.user-details {
  display: flex;
  gap: 20px;
  align-items: center;
  color: white;
  font-size: 14px;
}

.user-actions {
  display: flex;
  gap: 10px;
}

.login-btn, .add-book-btn, .logout-btn {
  padding: 8px 16px;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s ease;
  font-size: 14px;
}

.login-btn, .add-book-btn {
  background: #409eff;
  color: white;
}

.logout-btn {
  background: #f56c6c;
  color: white;
}

.login-btn:hover, .add-book-btn:hover {
  background: #66b1ff;
}

.logout-btn:hover {
  background: #f78989;
}

.toolbar {
  display: flex;
  gap: 20px;
  margin-bottom: 20px;
  align-items: center;
  flex-wrap: wrap;
}

.search-input {
  flex: 1;
  min-width: 200px;
  max-width: 400px;
  padding: 10px 15px;
  border: none;
  border-radius: 25px;
  font-size: 14px;
  background: rgba(255, 255, 255, 0.9);
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
}

.sort-select, .filter-select {
  padding: 10px 15px;
  border: none;
  border-radius: 8px;
  font-size: 14px;
  background: rgba(255, 255, 255, 0.9);
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  cursor: pointer;
}

.stats-panel {
  margin-bottom: 30px;
}

.stats-content {
  display: flex;
  justify-content: space-around;
  align-items: center;
  padding: 20px;
  background: rgba(255, 255, 255, 0.95);
  border-radius: 12px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
  flex-wrap: wrap;
  gap: 15px;
}

.stat-item {
  text-align: center;
}

.stat-label {
  font-size: 14px;
  color: #666;
  margin-right: 8px;
}

.stat-value {
  font-size: 18px;
  font-weight: bold;
  color: #409eff;
}

.book-list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
  gap: 25px;
}

.book-card {
  position: relative;
  background: rgba(255, 255, 255, 0.95);
  border-radius: 15px;
  padding: 20px;
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.15);
  transition: all 0.3s ease;
  min-height: 500px;
}

.book-card:hover {
  transform: translateY(-8px);
  box-shadow: 0 15px 35px rgba(0, 0, 0, 0.25);
}

.rank-badge {
  position: absolute;
  top: 15px;
  left: 15px;
  width: 35px;
  height: 35px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
  font-size: 16px;
  color: white;
  z-index: 10;
  box-shadow: 0 3px 10px rgba(0, 0, 0, 0.3);
}

.rank-first {
  background: linear-gradient(135deg, #ffd700, #ffed4e);
  color: #333;
}

.rank-second {
  background: linear-gradient(135deg, #c0c0c0, #e8e8e8);
  color: #333;
}

.rank-third {
  background: linear-gradient(135deg, #cd7f32, #e4a853);
  color: white;
}

.rank-normal {
  background: linear-gradient(135deg, #909399, #b1b3b8);
}

.user-badge {
  position: absolute;
  top: 15px;
  left: 55px;
  background: #67c23a;
  color: white;
  padding: 4px 8px;
  border-radius: 12px;
  font-size: 12px;
  z-index: 10;
}

.favorite-btn, .vote-btn, .delete-btn {
  position: absolute;
  z-index: 10;
  background: white;
  border: none;
  font-size: 20px;
  cursor: pointer;
  transition: all 0.3s ease;
  padding: 8px;
  border-radius: 50%;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.favorite-btn {
  top: 15px;
  right: 15px;
}

.vote-btn {
  top: 55px;
  right: 15px;
}

.delete-btn {
  top: 95px;
  right: 15px;
  background: #f56c6c;
  color: white;
}

.favorite-btn:hover, .vote-btn:hover {
  transform: scale(1.2);
}

.favorite-btn.is-favorite {
  color: #e6a23c;
}

.vote-btn.voted {
  background: #67c23a;
  color: white;
}

.vote-btn.disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.book-cover {
  width: 100%;
  height: 220px;
  overflow: hidden;
  border-radius: 10px;
  margin-bottom: 15px;
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.15);
}

.book-cover img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.3s ease;
}

.book-cover img:hover {
  transform: scale(1.05);
}

.book-info {
  padding: 0 5px;
}

.book-title {
  font-size: 18px;
  font-weight: bold;
  color: #303133;
  margin: 0 0 8px 0;
  line-height: 1.4;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.book-author, .book-genre {
  font-size: 14px;
  color: #606266;
  margin: 4px 0;
}

.book-stats {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin: 12px 0;
  flex-wrap: wrap;
  gap: 10px;
}

.rating {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 5px;
}

.hot, .votes {
  display: flex;
  align-items: center;
  gap: 4px;
  color: #f56c6c;
  font-weight: bold;
  font-size: 14px;
}

.votes {
  color: #67c23a;
}

.book-description {
  font-size: 13px;
  color: #909399;
  line-height: 1.5;
  margin: 12px 0;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.publish-date {
  font-size: 12px;
  color: #c0c4cc;
  display: flex;
  align-items: center;
  gap: 4px;
  margin: 8px 0 0 0;
}

.back-to-top {
  position: fixed;
  bottom: 30px;
  right: 30px;
  width: 50px;
  height: 50px;
  border-radius: 50%;
  background: #409eff;
  color: white;
  border: none;
  font-size: 24px;
  cursor: pointer;
  z-index: 1000;
  transition: all 0.3s ease;
  box-shadow: 0 4px 12px rgba(64, 158, 255, 0.3);
}

.back-to-top:hover {
  background: #66b1ff;
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(64, 158, 255, 0.4);
}

@media (max-width: 768px) {
  .ranking-container {
    padding: 15px;
  }
  
  .header {
    flex-direction: column;
    gap: 20px;
    text-align: center;
  }
  
  .user-info {
    align-items: center;
  }
  
  .title {
    font-size: 2rem;
  }
  
  .toolbar {
    flex-direction: column;
    align-items: stretch;
  }
  
  .search-input {
    max-width: none;
  }
  
  .stats-content {
    flex-direction: column;
    gap: 15px;
  }
  
  .book-list {
    grid-template-columns: 1fr;
  }
}
</style>

<style scoped>
.ranking-container {
  width: 100%;
  max-width: 1400px;
  margin: 0 auto;
  padding: 20px;
  min-height: 100vh;
  position: relative;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 30px;
  background: rgba(255, 255, 255, 0.1);
  padding: 20px 30px;
  border-radius: 15px;
  backdrop-filter: blur(10px);
}

.title {
  font-size: 2.5rem;
  font-weight: bold;
  color: white;
  text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.3);
  margin: 0;
}

.user-info {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 10px;
}

.user-details {
  display: flex;
  gap: 20px;
  align-items: center;
  color: white;
  font-size: 14px;
}

.user-actions {
  display: flex;
  gap: 10px;
}

.login-btn, .add-book-btn, .logout-btn {
  padding: 8px 16px;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s ease;
  font-size: 14px;
}

.login-btn, .add-book-btn {
  background: #409eff;
  color: white;
}

.logout-btn {
  background: #f56c6c;
  color: white;
}

.login-btn:hover, .add-book-btn:hover {
  background: #66b1ff;
}

.logout-btn:hover {
  background: #f78989;
}

.toolbar {
  display: flex;
  gap: 20px;
  margin-bottom: 20px;
  align-items: center;
  flex-wrap: wrap;
}

.search-input {
  flex: 1;
  min-width: 200px;
  max-width: 400px;
  padding: 10px 15px;
  border: none;
  border-radius: 25px;
  font-size: 14px;
  background: rgba(255, 255, 255, 0.9);
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
}

.sort-select, .filter-select {
  padding: 10px 15px;
  border: none;
  border-radius: 8px;
  font-size: 14px;
  background: rgba(255, 255, 255, 0.9);
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  cursor: pointer;
}

.stats-panel {
  margin-bottom: 30px;
}

.stats-content {
  display: flex;
  justify-content: space-around;
  align-items: center;
  padding: 20px;
  background: rgba(255, 255, 255, 0.95);
  border-radius: 12px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
  flex-wrap: wrap;
  gap: 15px;
}

.stat-item {
  text-align: center;
}

.stat-label {
  font-size: 14px;
  color: #666;
  margin-right: 8px;
}

.stat-value {
  font-size: 18px;
  font-weight: bold;
  color: #409eff;
}

.book-list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
  gap: 25px;
}

.book-card {
  position: relative;
  background: rgba(255, 255, 255, 0.95);
  border-radius: 15px;
  padding: 20px;
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.15);
  transition: all 0.3s ease;
  min-height: 500px;
}

.book-card:hover {
  transform: translateY(-8px);
  box-shadow: 0 15px 35px rgba(0, 0, 0, 0.25);
}

.rank-badge {
  position: absolute;
  top: 15px;
  left: 15px;
  width: 35px;
  height: 35px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
  font-size: 16px;
  color: white;
  z-index: 10;
  box-shadow: 0 3px 10px rgba(0, 0, 0, 0.3);
}

.rank-first {
  background: linear-gradient(135deg, #ffd700, #ffed4e);
  color: #333;
}

.rank-second {
  background: linear-gradient(135deg, #c0c0c0, #e8e8e8);
  color: #333;
}

.rank-third {
  background: linear-gradient(135deg, #cd7f32, #e4a853);
  color: white;
}

.rank-normal {
  background: linear-gradient(135deg, #909399, #b1b3b8);
}

.user-badge {
  position: absolute;
  top: 15px;
  left: 55px;
  background: #67c23a;
  color: white;
  padding: 4px 8px;
  border-radius: 12px;
  font-size: 12px;
  z-index: 10;
}

.favorite-btn, .vote-btn, .delete-btn {
  position: absolute;
  z-index: 10;
  background: white;
  border: none;
  font-size: 20px;
  cursor: pointer;
  transition: all 0.3s ease;
  padding: 8px;
  border-radius: 50%;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.favorite-btn {
  top: 15px;
  right: 15px;
}

.vote-btn {
  top: 55px;
  right: 15px;
}

.delete-btn {
  top: 95px;
  right: 15px;
  background: #f56c6c;
  color: white;
}

.favorite-btn:hover, .vote-btn:hover {
  transform: scale(1.2);
}

.favorite-btn.is-favorite {
  color: #e6a23c;
}

.vote-btn.voted {
  background: #67c23a;
  color: white;
}

.vote-btn.disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.book-cover {
  width: 100%;
  height: 220px;
  overflow: hidden;
  border-radius: 10px;
  margin-bottom: 15px;
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.15);
}

.book-cover img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.3s ease;
}

.book-cover img:hover {
  transform: scale(1.05);
}

.book-info {
  padding: 0 5px;
}

.book-title {
  font-size: 18px;
  font-weight: bold;
  color: #303133;
  margin: 0 0 8px 0;
  line-height: 1.4;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.book-author, .book-genre {
  font-size: 14px;
  color: #606266;
  margin: 4px 0;
}

.book-stats {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin: 12px 0;
  flex-wrap: wrap;
  gap: 10px;
}

.rating {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 5px;
}

.hot, .votes {
  display: flex;
  align-items: center;
  gap: 4px;
  color: #f56c6c;
  font-weight: bold;
  font-size: 14px;
}

.votes {
  color: #67c23a;
}

.book-description {
  font-size: 13px;
  color: #909399;
  line-height: 1.5;
  margin: 12px 0;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.publish-date {
  font-size: 12px;
  color: #c0c4cc;
  display: flex;
  align-items: center;
  gap: 4px;
  margin: 8px 0 0 0;
}

.back-to-top {
  position: fixed;
  bottom: 30px;
  right: 30px;
  width: 50px;
  height: 50px;
  border-radius: 50%;
  background: #409eff;
  color: white;
  border: none;
  font-size: 24px;
  cursor: pointer;
  z-index: 1000;
  transition: all 0.3s ease;
  box-shadow: 0 4px 12px rgba(64, 158, 255, 0.3);
}

.back-to-top:hover {
  background: #66b1ff;
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(64, 158, 255, 0.4);
}

@media (max-width: 768px) {
  .ranking-container {
    padding: 15px;
  }
  
  .header {
    flex-direction: column;
    gap: 20px;
    text-align: center;
  }
  
  .user-info {
    align-items: center;
  }
  
  .title {
    font-size: 2rem;
  }
  
  .toolbar {
    flex-direction: column;
    align-items: stretch;
  }
  
  .search-input {
    max-width: none;
  }
  
  .stats-content {
    flex-direction: column;
    gap: 15px;
  }
  
  .book-list {
    grid-template-columns: 1fr;
  }
}
</style>