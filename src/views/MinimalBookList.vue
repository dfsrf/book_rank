<template>
  <div class="minimal-books">
    <h1>📚 图书列表</h1>
    <div class="books">
      <div v-for="book in books" :key="book.id" class="book">
        <h3>{{ book.title }}</h3>
        <p>作者: {{ book.author }}</p>
        <p>评分: {{ book.rating }}</p>
        <button @click="voteForBook(book)">👍 投票 ({{ book.votes || 0 }})</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'

const books = ref([
  { id: 1, title: "人类简史", author: "尤瓦尔·赫拉利", rating: 4.8, votes: 0 },
  { id: 2, title: "百年孤独", author: "马尔克斯", rating: 4.9, votes: 0 },
  { id: 3, title: "三体", author: "刘慈欣", rating: 4.7, votes: 0 }
])

const voteForBook = (book) => {
  book.votes = (book.votes || 0) + 1
  alert(`为《${book.title}》投票成功！当前票数: ${book.votes}`)
}
</script>

<style scoped>
.minimal-books {
  padding: 40px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  min-height: 100vh;
  color: white;
}

.books {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 20px;
  margin-top: 30px;
}

.book {
  background: rgba(255, 255, 255, 0.95);
  padding: 20px;
  border-radius: 10px;
  color: #333;
}

.book h3 {
  margin: 0 0 10px 0;
}

.book p {
  margin: 5px 0;
}

.book button {
  background: #67c23a;
  color: white;
  border: none;
  padding: 10px 15px;
  border-radius: 5px;
  cursor: pointer;
  margin-top: 10px;
}

.book button:hover {
  background: #85ce61;
}
</style>