<template>
  <el-card 
    class="book-card" 
    :class="{ 'favorite-card': isFavorite }"
    shadow="hover"
  >
    <div class="card-content">
      <!-- 排名徽章 -->
      <div class="rank-badge" :class="getRankClass(rank)">
        {{ rank }}
      </div>
      
      <!-- 收藏按钮 -->
      <el-button
        class="favorite-btn"
        :icon="isFavorite ? StarFilled : Star"
        :type="isFavorite ? 'warning' : 'default'"
        circle
        size="small"
        @click="$emit('toggleFavorite', book.id)"
      />
      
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
            <el-rate
              v-model="book.rating"
              disabled
              show-score
              text-color="#ff9900"
              :max="5"
            />
          </div>
          <div class="hot">
            <el-icon><Fire /></el-icon>
            <span>{{ formatHot(book.hot) }}</span>
          </div>
        </div>
        
        <!-- 简短描述 -->
        <p class="book-description">{{ book.description }}</p>
        
        <!-- 出版日期 -->
        <p class="publish-date">
          <el-icon><Calendar /></el-icon>
          {{ formatDate(book.publishDate) }}
        </p>
      </div>
    </div>
  </el-card>
</template>

<script setup lang="ts">
import { Star, StarFilled, Fire, Calendar } from '@element-plus/icons-vue'
import type { Book } from '@/utils/mockData'

interface Props {
  book: Book
  rank: number
  isFavorite: boolean
}

defineProps<Props>()

defineEmits<{
  toggleFavorite: [bookId: number]
}>()

// 根据排名获取样式类
const getRankClass = (rank: number) => {
  if (rank === 1) return 'rank-first'
  if (rank === 2) return 'rank-second'
  if (rank === 3) return 'rank-third'
  return 'rank-normal'
}

// 格式化热度数值
const formatHot = (hot: number) => {
  if (hot >= 10000) {
    return (hot / 10000).toFixed(1) + 'w'
  }
  return hot.toString()
}

// 格式化日期
const formatDate = (dateString: string) => {
  const date = new Date(dateString)
  return date.getFullYear() + '年'
}
</script>

<style scoped>
.book-card {
  position: relative;
  transition: all 0.3s ease;
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  border: 2px solid transparent;
}

.book-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2) !important;
}

.favorite-card {
  border-color: #e6a23c;
  background: linear-gradient(135deg, rgba(255, 255, 255, 0.98), rgba(255, 248, 220, 0.95));
}

.card-content {
  position: relative;
}

.rank-badge {
  position: absolute;
  top: 10px;
  left: 10px;
  width: 30px;
  height: 30px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
  font-size: 14px;
  color: white;
  z-index: 10;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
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

.favorite-btn {
  position: absolute;
  top: 10px;
  right: 10px;
  z-index: 10;
  transition: all 0.3s ease;
}

.favorite-btn:hover {
  transform: scale(1.2);
}

.book-cover {
  width: 100%;
  height: 200px;
  overflow: hidden;
  border-radius: 8px;
  margin-bottom: 15px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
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
  padding: 0 10px;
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
  margin: 10px 0;
}

.rating {
  flex: 1;
}

.hot {
  display: flex;
  align-items: center;
  gap: 4px;
  color: #f56c6c;
  font-weight: bold;
  font-size: 14px;
}

.book-description {
  font-size: 13px;
  color: #909399;
  line-height: 1.5;
  margin: 10px 0;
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

@media (max-width: 768px) {
  .book-cover {
    height: 180px;
  }
  
  .book-title {
    font-size: 16px;
  }
  
  .book-stats {
    flex-direction: column;
    gap: 8px;
    align-items: flex-start;
  }
}
</style>