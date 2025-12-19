<template>
  <div style="background: white; padding: 20px; min-height: 100vh;">
    <!-- 头部 -->
    <header style="display: flex; justify-content: space-between; align-items: center; background: #f8f9fa; padding: 20px; border-radius: 10px; margin-bottom: 30px;">
      <h1 style="color: #409eff; margin: 0;">📚 图书风云榜</h1>
      
      <!-- 用户信息 -->
      <div v-if="currentUser" style="display: flex; align-items: center; gap: 15px;">
        <span style="color: #333;">👤 {{ currentUser.username }}</span>
        <span style="color: #666;">🗳️ 今日投票: {{ currentUser.votesToday }}/5</span>
        <button 
          @click="showAddBookModal = true"
          style="padding: 8px 16px; background: #67c23a; color: white; border: none; border-radius: 8px; cursor: pointer;"
        >
          ➕ 添加图书
        </button>
        <button 
          @click="logout"
          style="padding: 8px 16px; background: #f56c6c; color: white; border: none; border-radius: 8px; cursor: pointer;"
        >
          登出
        </button>
      </div>
      
      <div v-else>
        <button 
          @click="showLoginModal = true"
          style="padding: 8px 16px; background: #409eff; color: white; border: none; border-radius: 8px; cursor: pointer;"
        >
          登录/注册
        </button>
      </div>
    </header>
    
    <!-- 登录模态框 -->
    <div v-if="showLoginModal" style="position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center; z-index: 1000;">
      <div style="background: white; padding: 30px; border-radius: 15px; max-width: 400px; width: 90%;">
        <h2 style="text-align: center; color: #409eff; margin-bottom: 20px;">{{ isLogin ? '登录' : '注册' }}</h2>
        
        <div style="margin-bottom: 15px;">
          <label style="display: block; margin-bottom: 5px; color: #333;">用户名</label>
          <input v-model="loginForm.username" placeholder="请输入用户名" 
                 style="width: 100%; padding: 10px; border: 1px solid #ddd; border-radius: 5px;" />
        </div>
        
        <div style="margin-bottom: 15px;">
          <label style="display: block; margin-bottom: 5px; color: #333;">邮箱</label>
          <input v-model="loginForm.email" placeholder="请输入邮箱" 
                 style="width: 100%; padding: 10px; border: 1px solid #ddd; border-radius: 5px;" />
        </div>
        
        <div style="margin-bottom: 20px;">
          <label style="display: block; margin-bottom: 5px; color: #333;">密码</label>
          <input v-model="loginForm.password" type="password" placeholder="请输入密码" 
                 style="width: 100%; padding: 10px; border: 1px solid #ddd; border-radius: 5px;" />
        </div>
        
        <div style="display: flex; gap: 10px; justify-content: center;">
          <button @click="handleAuth" 
                  style="padding: 10px 20px; background: #409eff; color: white; border: none; border-radius: 5px; cursor: pointer;">
            {{ isLogin ? '登录' : '注册' }}
          </button>
          <button @click="toggleAuthMode" 
                  style="padding: 10px 20px; background: #909399; color: white; border: none; border-radius: 5px; cursor: pointer;">
            切换到{{ isLogin ? '注册' : '登录' }}
          </button>
          <button @click="closeLoginModal" 
                  style="padding: 10px 20px; background: #f56c6c; color: white; border: none; border-radius: 5px; cursor: pointer;">
            取消
          </button>
        </div>
      </div>
    </div>
    
    <!-- 添加图书模态框 -->
    <div v-if="showAddBookModal" style="position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center; z-index: 1000;">
      <div style="background: white; padding: 30px; border-radius: 15px; max-width: 500px; width: 90%;">
        <h2 style="text-align: center; color: #67c23a; margin-bottom: 20px;">➕ 添加新图书</h2>
        
        <div style="margin-bottom: 15px;">
          <label style="display: block; margin-bottom: 5px; color: #333;">书名</label>
          <input v-model="newBook.title" placeholder="请输入书名" 
                 style="width: 100%; padding: 10px; border: 1px solid #ddd; border-radius: 5px;" />
        </div>
        
        <div style="margin-bottom: 15px;">
          <label style="display: block; margin-bottom: 5px; color: #333;">作者</label>
          <input v-model="newBook.author" placeholder="请输入作者" 
                 style="width: 100%; padding: 10px; border: 1px solid #ddd; border-radius: 5px;" />
        </div>
        
        <div style="margin-bottom: 15px;">
          <label style="display: block; margin-bottom: 5px; color: #333;">类型</label>
          <input v-model="newBook.genre" placeholder="请输入图书类型" 
                 style="width: 100%; padding: 10px; border: 1px solid #ddd; border-radius: 5px;" />
        </div>
        
        <div style="margin-bottom: 15px;">
          <label style="display: block; margin-bottom: 5px; color: #333;">评分</label>
          <input v-model.number="newBook.rating" type="number" min="0" max="5" step="0.1" placeholder="请输入评分 (0-5)" 
                 style="width: 100%; padding: 10px; border: 1px solid #ddd; border-radius: 5px;" />
        </div>
        
        <div style="margin-bottom: 20px;">
          <label style="display: block; margin-bottom: 5px; color: #333;">描述</label>
          <textarea v-model="newBook.description" placeholder="请输入图书描述" 
                    style="width: 100%; padding: 10px; border: 1px solid #ddd; border-radius: 5px; min-height: 80px; resize: vertical;"></textarea>
        </div>
        
        <div style="display: flex; gap: 10px; justify-content: center;">
          <button @click="addBook" 
                  style="padding: 10px 20px; background: #67c23a; color: white; border: none; border-radius: 5px; cursor: pointer;">
            添加图书
          </button>
          <button @click="showAddBookModal = false" 
                  style="padding: 10px 20px; background: #f56c6c; color: white; border: none; border-radius: 5px; cursor: pointer;">
            取消
          </button>
        </div>
      </div>
    </div>
    
    <!-- 搜索栏 -->
    <div style="text-align: center; margin-bottom: 30px;">
      <input 
        v-model="searchQuery"
        placeholder="搜索图书..." 
        style="padding: 10px 20px; border: 2px solid #409eff; border-radius: 25px; width: 300px; font-size: 16px; outline: none;"
      />
    </div>
    
    <!-- 统计信息 -->
    <div style="text-align: center; color: #666; margin-bottom: 30px;">
      <span style="margin: 0 15px;">📊 总图书数: {{ filteredBooks.length }}</span>
      <span style="margin: 0 15px;">⭐ 平均评分: {{ averageRating.toFixed(1) }}</span>
      <span v-if="currentUser" style="margin: 0 15px;">🗳️ 今日投票: {{ currentUser.votesToday }}/5</span>
    </div>
    
    <!-- 排序选项 -->
    <div style="text-align: center; margin-bottom: 30px;">
      <button 
        v-for="option in sortOptions" 
        :key="option.value"
        @click="sortBy = option.value"
        :style="{
          padding: '8px 16px', 
          margin: '0 5px', 
          border: 'none', 
          borderRadius: '20px', 
          cursor: 'pointer',
          background: sortBy === option.value ? '#409eff' : '#f0f0f0',
          color: sortBy === option.value ? 'white' : '#333'
        }"
      >
        {{ option.label }}
      </button>
    </div>
    
    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 20px;">
      <div v-for="(book, index) in filteredBooks" :key="book.id" 
           style="border: 1px solid #e0e0e0; padding: 20px; border-radius: 10px; box-shadow: 0 2px 8px rgba(0,0,0,0.1); background: #fafafa; position: relative;">
        
        <!-- 排名徽章 -->
        <div :style="{
          position: 'absolute', 
          background: index === 0 ? '#ffd700' : index === 1 ? '#c0c0c0' : index === 2 ? '#cd7f32' : '#409eff', 
          color: index < 3 ? '#333' : 'white', 
          width: '30px', 
          height: '30px', 
          borderRadius: '50%', 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'center', 
          fontWeight: 'bold',
          left: '-5px', 
          top: '-5px',
          fontSize: '14px',
          boxShadow: '0 2px 8px rgba(0,0,0,0.2)',
          zIndex: '20'
        }">
          {{ index + 1 }}
        </div>
        
        <!-- 用户添加标识 -->
        <div v-if="book.addedBy" style="position: absolute; top: '5px'; left: '30px'; background: #67c23a; color: white; padding: 2px 6px; border-radius: 8px; font-size: 10px; zIndex: '20';">
          👤 用户
        </div>
        
        <!-- 删除按钮 - 仅用户添加的图书显示 -->
        <button 
          v-if="book.addedBy && currentUser && book.addedBy === currentUser.id"
          @click="deleteBook(book)"
          style="position: absolute; bottom: '10px'; right: '10px'; background: #f56c6c; color: white; border: none; border-radius: 50%; width: '25px'; height: '25px'; cursor: pointer; display: flex; align-items: center; justify-content: center; font-size: 12px; z-index: '20';"
          title="删除图书"
        >
          🗑️
        </button>
        
        <!-- 投票按钮 -->
        <button 
          v-if="currentUser"
          @click="voteForBook(book)"
          :disabled="!canVote(book)"
          :style="{
            position: 'absolute', 
            top: '5px', 
            right: '5px', 
            background: hasVoted(book) ? '#67c23a' : '#409eff', 
            color: 'white', 
            border: 'none', 
            borderRadius: '50%', 
            width: '30px', 
            height: '30px', 
            cursor: canVote(book) ? 'pointer' : 'not-allowed',
            opacity: canVote(book) ? '1' : '0.5',
            fontSize: '14px',
            zIndex: '20'
          }"
          style="display: flex; align-items: center; justify-content: center;"
        >
          👍
        </button>
        
        <!-- 图书信息后的投票数显示 -->
        <div v-if="currentUser && book.votes" style="background: white; padding: 8px; margin: 10px 0; border-radius: 8px; border: 1px solid #ddd; text-align: center;">
          <strong>🗳️ 投票数:</strong> {{ book.votes }} 票
        </div>
        
        <!-- 图书信息 -->
        <h3 style="margin: 10px 0; color: #333; font-size: 18px;">{{ book.title }}</h3>
        
        <!-- 图书封面 -->
        <img :src="book.coverUrl" :alt="book.title" 
             style="width: 100%; height: 200px; object-fit: cover; border-radius: 8px; margin: 15px 0; transition: transform 0.3s;"
             @mouseover="$event.target.style.transform='scale(1.05)'"
             @mouseout="$event.target.style.transform='scale(1)'" />
        <p style="color: #666; margin: 5px 0;"><strong>作者:</strong> {{ book.author }}</p>
        <p style="color: #666; margin: 5px 0;"><strong>评分:</strong> 
          <span style="color: #ff9900;">★★★★★☆</span> {{ book.rating }}
        </p>
        <div style="display: flex; justify-content: space-between; margin: 10px 0;">
          <span style="color: #f56c6c; font-weight: bold;">🔥 {{ book.hot }}</span>
          <span style="color: #409eff; font-weight: bold;">📚 {{ book.genre }}</span>
        </div>
        <p style="color: #888; font-size: 14px; margin: 10px 0; line-height: 1.5;">{{ book.description }}</p>
        <p style="color: #999; font-size: 12px;"><strong>出版年份:</strong> {{ new Date(book.publishDate).getFullYear() }}年</p>
        <p v-if="book.votes" style="color: #67c23a; font-size: 12px;"><strong>总投票数:</strong> {{ book.votes }} 票</p>
      </div>
    </div>
    
    <!-- 回到顶部按钮 -->
    <button 
      v-show="showBackToTop"
      @click="scrollToTop"
      style="position: fixed; bottom: 30px; right: 30px; width: 50px; height: 50px; border-radius: 50%; background: #409eff; color: white; border: none; font-size: 20px; cursor: pointer; box-shadow: 0 4px 12px rgba(64,158,255,0.3);"
    >
      ⬆️
    </button>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'

// 响应式数据
const searchQuery = ref('')
const sortBy = ref('rating')
const showBackToTop = ref(false)
const currentUser = ref(null)
const showLoginModal = ref(false)
const showAddBookModal = ref(false)
const isLogin = ref(true)

// 系统图书数据
const systemBooks = ref([
  {
    id: 1,
    title: "人类简史",
    author: "尤瓦尔·赫拉利",
    coverUrl: "https://picsum.photos/seed/book1/200/300.jpg",
    rating: 4.8,
    hot: 9850,
    description: "从认知革命到人工智能，探讨人类如何成为地球的主宰。这本书以全新的视角重新审视了人类发展历程。",
    publishDate: "2014-01-01",
    genre: "历史",
    votes: 0,
    voters: []
  },
  {
    id: 2,
    title: "百年孤独",
    author: "加西亚·马尔克斯",
    coverUrl: "https://picsum.photos/seed/book2/200/300.jpg",
    rating: 4.9,
    hot: 8920,
    description: "魔幻现实主义文学的代表作，讲述了布恩迪亚家族七代人的传奇故事。",
    publishDate: "1967-05-30",
    genre: "文学",
    votes: 0,
    voters: []
  },
  {
    id: 3,
    title: "三体",
    author: "刘慈欣",
    coverUrl: "https://picsum.photos/seed/book3/200/300.jpg",
    rating: 4.7,
    hot: 9560,
    description: "中国科幻文学的里程碑作品，讲述了地球文明与三体文明的宇宙级对抗。",
    publishDate: "2008-01-01",
    genre: "科幻",
    votes: 0,
    voters: []
  },
  {
    id: 4,
    title: "活着",
    author: "余华",
    coverUrl: "https://picsum.photos/seed/book4/200/300.jpg",
    rating: 4.6,
    hot: 8730,
    description: "一个人一生的故事，这是一个历尽世间沧桑和磨难老人的人生感言。",
    publishDate: "1993-01-01",
    genre: "文学",
    votes: 0,
    voters: []
  },
  {
    id: 5,
    title: "小王子",
    author: "安托万·德·圣埃克苏佩里",
    coverUrl: "https://picsum.photos/seed/book5/200/300.jpg",
    rating: 4.9,
    hot: 9210,
    description: "一个来自外星球的小王子的故事，充满了诗意和哲理。",
    publishDate: "1943-04-06",
    genre: "童话",
    votes: 0,
    voters: []
  },
  {
    id: 6,
    title: "红楼梦",
    author: "曹雪芹",
    coverUrl: "https://picsum.photos/seed/book6/200/300.jpg",
    rating: 4.9,
    hot: 9340,
    description: "中国古典小说的巅峰之作，描绘了一个封建大家族的兴衰史，展现了深刻的人性洞察。",
    publishDate: "1791-01-01",
    genre: "古典文学",
    votes: 0,
    voters: []
  },
  {
    id: 7,
    title: "1984",
    author: "乔治·奥威尔",
    coverUrl: "https://picsum.photos/seed/book7/200/300.jpg",
    rating: 4.5,
    hot: 8120,
    description: "一部经典的反乌托邦小说，描绘了一个令人窒息的极权主义社会，对现代社会具有深刻的警示意义。",
    publishDate: "1949-06-08",
    genre: "反乌托邦",
    votes: 0,
    voters: []
  },
  {
    id: 8,
    title: "追风筝的人",
    author: "卡勒德·胡赛尼",
    coverUrl: "https://picsum.photos/seed/book8/200/300.jpg",
    rating: 4.6,
    hot: 8650,
    description: "关于友谊、背叛与救赎的动人故事，展现了阿富汗的历史变迁和人性的复杂。",
    publishDate: "2003-05-29",
    genre: "现代文学",
    votes: 0,
    voters: []
  },
  {
    id: 9,
    title: "解忧杂货店",
    author: "东野圭吾",
    coverUrl: "https://picsum.photos/seed/book9/200/300.jpg",
    rating: 4.4,
    hot: 7890,
    description: "一个能够回答烦恼的神奇杂货店，通过温暖人心的故事展现了人与人之间的羁绊。",
    publishDate: "2012-03-28",
    genre: "推理小说",
    votes: 0,
    voters: []
  },
  {
    id: 10,
    title: "围城",
    author: "钱钟书",
    coverUrl: "https://picsum.photos/seed/book10/200/300.jpg",
    rating: 4.3,
    hot: 7410,
    description: "一部充满幽默与智慧的小说，深刻揭示了知识分子的精神困境和人生选择。",
    publishDate: "1947-01-01",
    genre: "现代文学",
    votes: 0,
    voters: []
  }
])

// 用户添加的图书
const userBooks = ref([])

// 表单数据
const loginForm = ref({
  username: '',
  email: '',
  password: ''
})

const newBook = ref({
  title: '',
  author: '',
  genre: '',
  rating: 4.0,
  description: ''
})

// 所有图书
const books = computed(() => [...systemBooks.value, ...userBooks.value])

// 排序选项
const sortOptions = [
  { label: '按评分', value: 'rating' },
  { label: '按热度', value: 'hot' },
  { label: '按投票数', value: 'votes' },
  { label: '按书名', value: 'title' }
]

// 初始化
onMounted(() => {
  loadCurrentUser()
  loadUserBooks()
  window.addEventListener('scroll', handleScroll)
})

onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll)
})

// 加载当前用户
const loadCurrentUser = () => {
  const savedUser = localStorage.getItem('currentUser')
  if (savedUser) {
    currentUser.value = JSON.parse(savedUser)
  }
}

// 加载用户图书
const loadUserBooks = () => {
  const saved = localStorage.getItem('userBooks')
  if (saved) {
    userBooks.value = JSON.parse(saved)
  }
}

// 保存用户图书
const saveUserBooks = () => {
  localStorage.setItem('userBooks', JSON.stringify(userBooks.value))
}

// 切换登录/注册模式
const toggleAuthMode = () => {
  isLogin.value = !isLogin.value
}

// 关闭登录模态框
const closeLoginModal = () => {
  showLoginModal.value = false
  loginForm.value = { username: '', email: '', password: '' }
}

// 处理登录/注册
const handleAuth = () => {
  if (isLogin.value) {
    // 登录
    const users = JSON.parse(localStorage.getItem('users') || '[]')
    const user = users.find(u => u.username === loginForm.value.username && u.password === loginForm.value.password)
    
    if (user) {
      currentUser.value = user
      localStorage.setItem('currentUser', JSON.stringify(user))
      closeLoginModal()
      alert('登录成功！')
    } else {
      alert('用户名或密码错误！')
    }
  } else {
    // 注册
    const users = JSON.parse(localStorage.getItem('users') || '[]')
    
    if (users.some(u => u.username === loginForm.value.username)) {
      alert('用户名已存在！')
      return
    }
    
    const newUser = {
      id: Date.now().toString(),
      username: loginForm.value.username,
      email: loginForm.value.email,
      password: loginForm.value.password,
      votesToday: 5,
      lastVoteDate: new Date().toDateString()
    }
    
    users.push(newUser)
    localStorage.setItem('users', JSON.stringify(users))
    
    currentUser.value = newUser
    localStorage.setItem('currentUser', JSON.stringify(newUser))
    closeLoginModal()
    alert('注册成功！')
  }
}

// 登出
const logout = () => {
  currentUser.value = null
  localStorage.removeItem('currentUser')
}

// 添加图书
const addBook = () => {
  if (!newBook.value.title || !newBook.value.author) {
    alert('请填写书名和作者！')
    return
  }
  
  const book = {
    id: Date.now().toString(),
    ...newBook.value,
    coverUrl: `https://picsum.photos/seed/book${Date.now()}/200/300.jpg`,
    hot: Math.floor(Math.random() * 1000) + 1000,
    publishDate: new Date().toISOString().split('T')[0],
    votes: 0,
    voters: [],
    addedBy: currentUser.value.id
  }
  
  userBooks.value.push(book)
  saveUserBooks()
  showAddBookModal.value = false
  newBook.value = { title: '', author: '', genre: '', rating: 4.0, description: '' }
  alert('图书添加成功！')
}

// 删除图书
const deleteBook = (book) => {
  if (confirm(`确定要删除《${book.title}》吗？`)) {
    const index = userBooks.value.findIndex(b => b.id === book.id)
    if (index > -1) {
      userBooks.value.splice(index, 1)
      saveUserBooks()
      alert('图书删除成功！')
    }
  }
}

// 投票功能
const voteForBook = (book) => {
  if (currentUser.value.votesToday <= 0) {
    alert('今日投票次数已用完！')
    return
  }
  
  if (book.voters && book.voters.includes(currentUser.value.id)) {
    alert('您已经为这本书投过票了！')
    return
  }
  
  // 更新图书投票数
  if (!book.voters) book.voters = []
  book.voters.push(currentUser.value.id)
  book.votes = (book.votes || 0) + 1
  
  // 更新用户投票数
  currentUser.value.votesToday -= 1
  localStorage.setItem('currentUser', JSON.stringify(currentUser.value))
  
  // 更新系统图书或用户图书
  if (book.addedBy) {
    saveUserBooks()
  } else {
    const systemBook = systemBooks.value.find(b => b.id === book.id)
    if (systemBook) {
      systemBook.votes = book.votes
      systemBook.voters = [...book.voters]
    }
  }
  
  alert('投票成功！')
}

// 检查是否可以投票
const canVote = (book) => {
  return currentUser.value && 
         currentUser.value.votesToday > 0 && 
         (!book.voters || !book.voters.includes(currentUser.value.id))
}

// 检查是否已投票
const hasVoted = (book) => {
  return book.voters && book.voters.includes(currentUser.value.id)
}

// 过滤和计算
const filteredBooks = computed(() => {
  let result = [...books.value]
  
  // 搜索过滤
  if (searchQuery.value.trim()) {
    const query = searchQuery.value.toLowerCase()
    result = result.filter(book =>
      book.title.toLowerCase().includes(query) ||
      book.author.toLowerCase().includes(query) ||
      book.genre.toLowerCase().includes(query)
    )
  }
  
  // 排序
  switch (sortBy.value) {
    case 'rating':
      return result.sort((a, b) => b.rating - a.rating)
    case 'hot':
      return result.sort((a, b) => b.hot - a.hot)
    case 'votes':
      return result.sort((a, b) => (b.votes || 0) - (a.votes || 0))
    case 'title':
      return result.sort((a, b) => a.title.localeCompare(b.title))
    default:
      return result
  }
})

// 计算平均评分
const averageRating = computed(() => {
  if (filteredBooks.value.length === 0) return 0
  const total = filteredBooks.value.reduce((sum, book) => sum + book.rating, 0)
  return total / filteredBooks.value.length
})

// 滚动事件
const handleScroll = () => {
  showBackToTop.value = window.scrollY > 300
}

const scrollToTop = () => {
  window.scrollTo({
    top: 0,
    behavior: 'smooth'
  })
}
</script>