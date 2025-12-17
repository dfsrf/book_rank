import type { Book } from './mockData'
import { mockBooks } from './mockData'

export interface UserBook extends Book {
  addedBy?: string
  addedAt?: string
  votes: number
  userVoters: string[] // 投过票的用户ID列表
}

// 扩展Book接口以包含投票属性
declare module './mockData' {
  interface Book {
    votes?: number
    userVoters?: string[]
  }
}

const USER_BOOKS_KEY = 'user_added_books'
const VOTES_KEY = 'book_votes'

// 获取投票数据
export const getVotesData = (): Record<string, { votes: number; userVoters: string[] }> => {
  const votes = localStorage.getItem(VOTES_KEY)
  return votes ? JSON.parse(votes) : {}
}

// 保存投票数据
export const saveVotesData = (votesData: Record<string, { votes: number; userVoters: string[] }>): void => {
  localStorage.setItem(VOTES_KEY, JSON.stringify(votesData))
}

// 获取用户添加的图书
export const getUserBooks = (): UserBook[] => {
  const books = localStorage.getItem(USER_BOOKS_KEY)
  return books ? JSON.parse(books) : []
}

// 保存用户添加的图书
export const saveUserBooks = (books: UserBook[]): void => {
  localStorage.setItem(USER_BOOKS_KEY, JSON.stringify(books))
}

// 添加新图书
export const addBook = (book: Omit<UserBook, 'id' | 'addedAt' | 'votes' | 'userVoters'>, userId: string): { success: boolean; message: string; book?: UserBook } => {
  const books = getUserBooks()
  
  // 检查是否已存在相同的图书
  if (books.some(b => b.title === book.title && b.author === book.author)) {
    return { success: false, message: '该图书已存在' }
  }
  
  const newBook: UserBook = {
    ...book,
    id: Date.now().toString(),
    addedAt: new Date().toISOString(),
    votes: 0,
    userVoters: []
  }
  
  books.push(newBook)
  saveUserBooks(books)
  
  return { success: true, message: '图书添加成功', book: newBook }
}

// 给图书投票（支持系统和用户图书）
export const voteForBook = (bookId: string, userId: string): { success: boolean; message: string } => {
  // 获取当前投票数据
  const votesData = getVotesData()
  
  // 检查用户是否已投票
  const bookVotes = votesData[bookId] || { votes: 0, userVoters: [] }
  
  if (bookVotes.userVoters.includes(userId)) {
    return { success: false, message: '您已经为这本图书投过票了' }
  }
  
  // 更新投票数据
  bookVotes.votes += 1
  bookVotes.userVoters.push(userId)
  votesData[bookId] = bookVotes
  saveVotesData(votesData)
  
  return { success: true, message: '投票成功！' }
}

// 获取合并后的图书列表（系统图书 + 用户图书 + 投票数据）
export const getAllBooks = (): (Book | UserBook)[] => {
  const userBooks = getUserBooks()
  const votesData = getVotesData()
  
  // 为所有系统图书添加投票数据
  const systemBooksWithVotes = mockBooks.map(book => ({
    ...book,
    votes: votesData[book.id]?.votes || 0,
    userVoters: votesData[book.id]?.userVoters || []
  }))
  
  // 为用户添加的图书添加投票数据
  const userBooksWithVotes = userBooks.map(book => ({
    ...book,
    votes: votesData[book.id]?.votes || book.votes || 0,
    userVoters: votesData[book.id]?.userVoters || book.userVoters || []
  }))
  
  return [...systemBooksWithVotes, ...userBooksWithVotes]
}

// 删除用户添加的图书
export const deleteUserBook = (bookId: string, userId: string): { success: boolean; message: string } => {
  const books = getUserBooks()
  const bookIndex = books.findIndex(b => b.id === bookId && b.addedBy === userId)
  
  if (bookIndex === -1) {
    return { success: false, message: '图书不存在或无权删除' }
  }
  
  books.splice(bookIndex, 1)
  saveUserBooks(books)
  
  return { success: true, message: '图书删除成功' }
}