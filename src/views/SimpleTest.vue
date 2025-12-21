<template>
  <div class="simple-test">
    <h1>测试页面</h1>
    <p>当前时间: {{ currentTime }}</p>
    <p>计数器: {{ counter }}</p>
    <button @click="counter++">点击 +1</button>
    
    <div class="test-books">
      <div v-for="book in books" :key="book.id" class="book-item">
        {{ book.title }} - {{ book.author }}
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'

const counter = ref(0)
const currentTime = ref('')

const books = ref([
  { id: 1, title: "测试图书1", author: "作者1" },
  { id: 2, title: "测试图书2", author: "作者2" }
])

onMounted(() => {
  currentTime.value = new Date().toLocaleString()
  console.log('页面加载完成')
})
</script>

<style scoped>
.simple-test {
  padding: 20px;
  background: rgba(255, 255, 255, 0.9);
  min-height: 100vh;
  border-radius: 10px;
  margin: 20px;
}

.test-books {
  margin-top: 20px;
}

.book-item {
  background: #f0f0f0;
  padding: 10px;
  margin: 5px 0;
  border-radius: 5px;
}
</style>