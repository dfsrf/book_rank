<template>
  <div class="simple-ranking">
    <!-- 标题 -->
    <header class="header">
      <h1>📚 图书风云榜</h1>
      <div class="user-section">
        <div v-if="user">
          <span>👤 {{ user.username }}</span>
          <span>🗳️ 投票: {{ user.votesToday }}/5</span>
          <button @click="goToAddBook">➕ 添加图书</button>
          <button @click="handleLogout">登出</button>
        </div>
        <div v-else>
          <button @click="goToLogin">登录/注册</button>
        </div>
      </div>
    </header>

    <!-- 搜索栏 -->
    <div class="toolbar">
      <input v-model="searchQuery" placeholder="搜索图书..." />
      <select v-model="sortBy">
        <option value="rating">按评分</option>
        <option value="hot">按热度</option>
        <option value="votes">按投票数</option>
      </select>
    </div>

    <!-- 统计 -->
    <div class="stats">
      <div>总图书数: {{ displayBooks.length }}</div>
      <div>平均评分: {{ averageRating.toFixed(1) }}</div>
    </div>

    <!-- 图书列表 -->
    <div class="book-list">
      <div v-for="(book, index) in displayBooks" :key="book.id" class="book-card">
        <div class="rank" :class="getRankClass(index + 1)">{{ index + 1 }}</div>
        
        <img :src="book.coverUrl" :alt="book.title" class="cover" />
        
        <div class="info">
          <h3>{{ book.title }}</h3>
          <p>作者: {{ book.author }}</p>
          <p>类型: {{ book.genre }}</p>
          <p>评分: {{ book.rating }}</p>
          <p>热度: {{ book.hot }}</p>
          
          <!-- 投票按钮 -->
          <button 
            v-if="user"
            @click="voteForBook(book)"
            :disabled="user.votesToday <= 0 || book.userVoters?.includes(user.id)"
            class="vote-btn"
            :class="{ voted: book.userVoters?.includes(user.id) }"
          >
            👍 {{ book.votes || 0 }}
          </button>
          <p v-else class="vote-hint">🔐 请登录后投票</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { getCurrentUser, logout as authLogout, checkAndUpdateVotes, useVote } from '../utils/auth'
import { voteForBook as voteForBookUtil } from '../utils/bookManager'

const router = useRouter()

const searchQuery = ref('')
const sortBy = ref('rating')
const user = ref(null)

// 扩展的图书数据
const mockBooks = ref([
  {
    id: '1',
    title: "人类简史",
    author: "尤瓦尔·赫拉利",
    coverUrl: "https://picsum.photos/seed/book1/200/300.jpg",
    rating: 4.8,
    hot: 9850,
    genre: "历史",
    votes: 0,
    userVoters: []
  },
  {
    id: '2', 
    title: "百年孤独",
    author: "加西亚·马尔克斯",
    coverUrl: "https://picsum.photos/seed/book2/200/300.jpg",
    rating: 4.9,
    hot: 8920,
    genre: "文学",
    votes: 0,
    userVoters: []
  },
  {
    id: '3',
    title: "三体",
    author: "刘慈欣", 
    coverUrl: "https://picsum.photos/seed/book3/200/300.jpg",
    rating: 4.7,
    hot: 9560,
    genre: "科幻",
    votes: 0,
    userVoters: []
  },
  {
    id: '4',
    title: "活着",
    author: "余华",
    coverUrl: "https://picsum.photos/seed/book4/200/300.jpg",
    rating: 4.6,
    hot: 8730,
    genre: "文学",
    votes: 0,
    userVoters: []
  },
  {
    id: '5',
    title: "小王子",
    author: "安托万·德·圣埃克苏佩里",
    coverUrl: "https://picsum.photos/seed/book5/200/300.jpg",
    rating: 4.9,
    hot: 9210,
    genre: "童话",
    votes: 0,
    userVoters: []
  },
  {
    id: '6',
    title: "围城",
    author: "钱钟书",
    coverUrl: "https://picsum.photos/seed/book6/200/300.jpg",
    rating: 4.5,
    hot: 7890,
    genre: "文学",
    votes: 0,
    userVoters: []
  },
  {
    id: '7',
    title: "红楼梦",
    author: "曹雪芹",
    coverUrl: "https://picsum.photos/seed/book7/200/300.jpg",
    rating: 4.9,
    hot: 9430,
    genre: "古典文学",
    votes: 0,
    userVoters: []
  },
  {
    id: '8',
    title: "霍乱时期的爱情",
    author: "加西亚·马尔克斯",
    coverUrl: "https://picsum.photos/seed/book8/200/300.jpg",
    rating: 4.6,
    hot: 8120,
    genre: "文学",
    votes: 0,
    userVoters: []
  },
  {
    id: '9',
    title: "1984",
    author: "乔治·奥威尔",
    coverUrl: "https://picsum.photos/seed/book9/200/300.jpg",
    rating: 4.7,
    hot: 8870,
    genre: "科幻",
    votes: 0,
    userVoters: []
  },
  {
    id: '10',
    title: "挪威的森林",
    author: "村上春树",
    coverUrl: "https://picsum.photos/seed/book10/200/300.jpg",
    rating: 4.4,
    hot: 7650,
    genre: "文学",
    votes: 0,
    userVoters: []
  }
])

// 投票数据存储
const votesData = ref({})

onMounted(() => {
  user.value = checkAndUpdateVotes()
  // 加载投票数据
  loadVotesData()
})

const loadVotesData = () => {
  const savedVotes = localStorage.getItem('book_votes')
  if (savedVotes) {
    votesData.value = JSON.parse(savedVotes)
  }
}

const displayBooks = computed(() => {
  let books = mockBooks.value.map(book => ({
    ...book,
    votes: votesData.value[book.id]?.votes || 0,
    userVoters: votesData.value[book.id]?.userVoters || []
  }))
  
  // 搜索过滤
  if (searchQuery.value.trim()) {
    const query = searchQuery.value.toLowerCase()
    books = books.filter(book =>
      book.title.toLowerCase().includes(query) ||
      book.author.toLowerCase().includes(query) ||
      book.genre.toLowerCase().includes(query)
    )
  }
  
  // 排序
  switch (sortBy.value) {
    case 'rating':
      return books.sort((a, b) => b.rating - a.rating)
    case 'hot':
      return books.sort((a, b) => b.hot - a.hot)
    case 'votes':
      return books.sort((a, b) => (b.votes || 0) - (a.votes || 0))
    default:
      return books
  }
})

const averageRating = computed(() => {
  if (displayBooks.value.length === 0) return 0
  const total = displayBooks.value.reduce((sum, book) => sum + book.rating, 0)
  return total / displayBooks.value.length
})

const getRankClass = (rank) => {
  if (rank === 1) return 'rank-first'
  if (rank === 2) return 'rank-second'
  if (rank === 3) return 'rank-third'
  return 'rank-normal'
}

const voteForBook = (book) => {
  if (!user.value) {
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
  
  // 使用投票次数
  const voteResult = useVote(user.value)
  if (!voteResult.success) {
    alert(voteResult.message)
    return
  }
  
  user.value = voteResult.updatedUser
  
  // 更新图书投票数据
  const bookVotes = votesData.value[book.id] || { votes: 0, userVoters: [] }
  bookVotes.votes += 1
  bookVotes.userVoters.push(user.value.id)
  votesData.value[book.id] = bookVotes
  
  // 保存到localStorage
  localStorage.setItem('book_votes', JSON.stringify(votesData.value))
  
  alert(`投票成功！剩余投票次数：${user.value.votesToday}`)
}

const goToAddBook = () => {
  router.push('/add-book')
}

const goToLogin = () => {
  router.push('/login')
}

const handleLogout = () => {
  authLogout()
  user.value = null
}
</script>

<style scoped>
.simple-ranking {
  padding: 20px;
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: rgba(255, 255, 255, 0.1);
  padding: 20px;
  border-radius: 10px;
  margin-bottom: 20px;
  color: white;
}

.header h1 {
  margin: 0;
  font-size: 2rem;
}

.user-section {
  display: flex;
  gap: 15px;
  align-items: center;
}

.user-section button {
  padding: 8px 16px;
  border: none;
  border-radius: 5px;
  cursor: pointer;
  background: #409eff;
  color: white;
  transition: all 0.3s ease;
}

.user-section button:hover {
  background: #66b1ff;
}

.toolbar {
  display: flex;
  gap: 20px;
  margin-bottom: 20px;
  flex-wrap: wrap;
}

.toolbar input, .toolbar select {
  padding: 12px 16px;
  border: none;
  border-radius: 25px;
  font-size: 14px;
  background: rgba(255, 255, 255, 0.9);
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
}

.toolbar input {
  flex: 1;
  max-width: 400px;
}

.stats {
  display: flex;
  gap: 30px;
  background: rgba(255, 255, 255, 0.95);
  padding: 20px;
  border-radius: 10px;
  margin-bottom: 30px;
  justify-content: center;
  flex-wrap: wrap;
}

.stats > div {
  font-size: 16px;
  font-weight: bold;
  color: #409eff;
}

.book-list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
  gap: 25px;
}

.book-card {
  background: rgba(255, 255, 255, 0.95);
  border-radius: 15px;
  padding: 20px;
  position: relative;
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.15);
  transition: all 0.3s ease;
}

.book-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 15px 35px rgba(0, 0, 0, 0.25);
}

.rank {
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

.cover {
  width: 100%;
  height: 200px;
  object-fit: cover;
  border-radius: 10px;
  margin-bottom: 15px;
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.1);
}

.info h3 {
  margin: 0 0 10px 0;
  color: #303133;
  font-size: 18px;
  line-height: 1.4;
}

.info p {
  margin: 6px 0;
  color: #606266;
  font-size: 14px;
}

.vote-btn {
  background: #67c23a;
  color: white;
  border: none;
  padding: 10px 20px;
  border-radius: 8px;
  cursor: pointer;
  margin-top: 15px;
  font-size: 14px;
  font-weight: bold;
  transition: all 0.3s ease;
}

.vote-btn:hover:not(:disabled) {
  background: #85ce61;
  transform: translateY(-2px);
}

.vote-btn.voted {
  background: #e6a23c;
}

.vote-btn:disabled {
  background: #ccc;
  cursor: not-allowed;
  opacity: 0.6;
}

.vote-hint {
  color: #909399;
  font-size: 12px;
  margin-top: 15px;
  font-style: italic;
}

@media (max-width: 768px) {
  .header {
    flex-direction: column;
    gap: 15px;
    text-align: center;
  }
  
  .user-section {
    flex-wrap: wrap;
    justify-content: center;
  }
  
  .toolbar {
    flex-direction: column;
    align-items: stretch;
  }
  
  .toolbar input {
    max-width: none;
  }
  
  .stats {
    flex-direction: column;
    gap: 10px;
    text-align: center;
  }
  
  .book-list {
    grid-template-columns: 1fr;
  }
}
</style>