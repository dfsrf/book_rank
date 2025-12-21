<template>
  <div class="basic-test">
    <h1>基础测试页面</h1>
    <p>如果您能看到这些文字，说明Vue正常工作</p>
    <div class="test-content">
      <p>当前时间: {{ time }}</p>
      <button @click="clickCount++">点击测试 ({{ clickCount }})</button>
    </div>
  </div>
</template>

<script>
export default {
  data() {
    return {
      time: new Date().toLocaleString(),
      clickCount: 0
    }
  },
  mounted() {
    console.log('基础测试页面已加载')
  }
}
</script>

<style scoped>
.basic-test {
  padding: 40px;
  background: rgba(255, 255, 255, 0.9);
  min-height: 100vh;
  color: #333;
}

.test-content {
  margin-top: 20px;
}

button {
  padding: 10px 20px;
  background: #409eff;
  color: white;
  border: none;
  border-radius: 5px;
  cursor: pointer;
}

button:hover {
  background: #66b1ff;
}
</style>