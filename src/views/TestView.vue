<template>
  <div class="test-page">
    <h1>测试页面</h1>
    <p>如果你能看到这个页面，说明路由正常</p>
    <p>当前时间: {{ new Date().toLocaleString() }}</p>
  </div>
</template>

<script setup>
</script>

<style scoped>
.test-page {
  padding: 20px;
  background: rgba(255, 255, 255, 0.9);
  min-height: 100vh;
}
</style>