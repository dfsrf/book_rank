import { createRouter, createWebHistory } from 'vue-router'
import ScrollTest from '@/views/ScrollTest.vue'
import SimpleRankingView from '@/views/SimpleRankingView.vue'
import LoginView from '@/views/LoginView.vue'
import AddBookView from '@/views/AddBookView.vue'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      name: 'ranking',
      component: SimpleRankingView
    },
    {
      path: '/test',
      name: 'test',
      component: ScrollTest
    },
    {
      path: '/login',
      name: 'login',
      component: LoginView
    },
    {
      path: '/add-book',
      name: 'add-book',
      component: AddBookView
    }
  ]
})

// 全局前置守卫 - 确保路由切换时滚动到顶部
router.beforeEach((to, from, next) => {
  window.scrollTo(0, 0)
  next()
})

export default router