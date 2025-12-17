export interface User {
  id: string
  username: string
  email: string
  votesToday: number
  lastVoteDate: string
  createdAt: string
}

export interface AuthState {
  user: User | null
  isAuthenticated: boolean
}

const USERS_KEY = 'book_rank_users'
const CURRENT_USER_KEY = 'book_rank_current_user'

// 模拟用户数据库
const getUsers = (): User[] => {
  const users = localStorage.getItem(USERS_KEY)
  return users ? JSON.parse(users) : []
}

const saveUsers = (users: User[]): void => {
  localStorage.setItem(USERS_KEY, JSON.stringify(users))
}

// 用户注册
export const register = (username: string, email: string, password: string): { success: boolean; message: string } => {
  const users = getUsers()
  
  // 检查用户名和邮箱是否已存在
  if (users.some(u => u.username === username)) {
    return { success: false, message: '用户名已存在' }
  }
  
  if (users.some(u => u.email === email)) {
    return { success: false, message: '邮箱已被注册' }
  }
  
  const newUser: User = {
    id: Date.now().toString(),
    username,
    email,
    votesToday: 5,
    lastVoteDate: new Date().toDateString(),
    createdAt: new Date().toISOString()
  }
  
  users.push(newUser)
  saveUsers(users)
  
  // 保存密码（实际项目中应该加密）
  const passwords = JSON.parse(localStorage.getItem('book_rank_passwords') || '{}')
  passwords[newUser.id] = password
  localStorage.setItem('book_rank_passwords', JSON.stringify(passwords))
  
  return { success: true, message: '注册成功' }
}

// 用户登录
export const login = (username: string, password: string): { success: boolean; message: string; user?: User } => {
  const users = getUsers()
  const passwords = JSON.parse(localStorage.getItem('book_rank_passwords') || '{}')
  
  const user = users.find(u => u.username === username)
  
  if (!user) {
    return { success: false, message: '用户不存在' }
  }
  
  if (passwords[user.id] !== password) {
    return { success: false, message: '密码错误' }
  }
  
  // 检查是否需要重置每日投票
  const today = new Date().toDateString()
  if (user.lastVoteDate !== today) {
    user.votesToday = 5
    user.lastVoteDate = today
    saveUsers(users)
  }
  
  localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user))
  return { success: true, message: '登录成功', user }
}

// 用户登出
export const logout = (): void => {
  localStorage.removeItem(CURRENT_USER_KEY)
}

// 获取当前用户
export const getCurrentUser = (): User | null => {
  const userData = localStorage.getItem(CURRENT_USER_KEY)
  return userData ? JSON.parse(userData) : null
}

// 检查并更新投票状态
export const checkAndUpdateVotes = (): User | null => {
  const user = getCurrentUser()
  if (!user) return null
  
  const today = new Date().toDateString()
  if (user.lastVoteDate !== today) {
    user.votesToday = 5
    user.lastVoteDate = today
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user))
    
    // 更新用户数据库
    const users = getUsers()
    const userIndex = users.findIndex(u => u.id === user.id)
    if (userIndex !== -1) {
      users[userIndex] = user
      saveUsers(users)
    }
  }
  
  return user
}

// 使用投票
export const useVote = (user: User): { success: boolean; message: string; updatedUser?: User } => {
  if (user.votesToday <= 0) {
    return { success: false, message: '今日投票次数已用完，请明天再来' }
  }
  
  user.votesToday -= 1
  localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user))
  
  // 更新用户数据库
  const users = getUsers()
  const userIndex = users.findIndex(u => u.id === user.id)
  if (userIndex !== -1) {
    users[userIndex] = user
    saveUsers(users)
  }
  
  return { success: true, message: `投票成功！剩余投票次数：${user.votesToday}`, updatedUser: user }
}