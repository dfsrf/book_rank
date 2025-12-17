<template>
  <div class="scroll-test">
    <div class="header">
      <h1>滚动测试页面</h1>
      <button @click="scrollToBottom">滚动到底部</button>
      <button @click="scrollToTop">回到顶部</button>
    </div>
    
    <div class="content">
      <div v-for="i in 50" :key="i" class="item">
        内容块 {{ i }}
      </div>
    </div>
    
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
import { ref, onMounted, onUnmounted } from 'vue'

const showBackToTop = ref(false)

const handleScroll = () => {
  showBackToTop.value = window.pageYOffset > 100
  console.log('滚动位置:', window.pageYOffset)
}

const scrollToTop = () => {
  window.scrollTo({
    top: 0,
    behavior: 'smooth'
  })
}

const scrollToBottom = () => {
  window.scrollTo({
    top: document.body.scrollHeight,
    behavior: 'smooth'
  })
}

onMounted(() => {
  window.addEventListener('scroll', handleScroll)
  console.log('页面高度:', document.body.scrollHeight)
})

onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll)
})
</script>

<style scoped>
.scroll-test {
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.header {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  background: rgba(255, 255, 255, 0.9);
  padding: 20px;
  text-align: center;
  z-index: 100;
}

.content {
  margin-top: 80px;
  padding: 20px;
}

.item {
  background: rgba(255, 255, 255, 0.9);
  margin: 20px auto;
  padding: 40px;
  border-radius: 10px;
  max-width: 600px;
  text-align: center;
  font-size: 18px;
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
}

* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

html, body {
  height: 100%;
  overflow-x: hidden;
}
</style>