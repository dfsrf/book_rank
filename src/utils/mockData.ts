export interface Book {
  id: number
  title: string
  author: string
  coverUrl: string
  rating: number
  hot: number
  description: string
  publishDate: string
  genre: string
}

export const mockBooks: Book[] = [
  {
    id: 1,
    title: "人类简史",
    author: "尤瓦尔·赫拉利",
    coverUrl: "https://picsum.photos/seed/book1/200/300.jpg",
    rating: 4.8,
    hot: 9850,
    description: "从认知革命到人工智能，探讨人类如何成为地球的主宰。这本书以全新的视角重新审视了人类发展历程。",
    publishDate: "2014-01-01",
    genre: "历史"
  },
  {
    id: 2,
    title: "百年孤独",
    author: "加西亚·马尔克斯",
    coverUrl: "https://picsum.photos/seed/book2/200/300.jpg",
    rating: 4.9,
    hot: 8920,
    description: "魔幻现实主义文学的代表作，讲述了布恩迪亚家族七代人的传奇故事，展现了拉丁美洲的历史命运。",
    publishDate: "1967-05-30",
    genre: "文学"
  },
  {
    id: 3,
    title: "三体",
    author: "刘慈欣",
    coverUrl: "https://picsum.photos/seed/book3/200/300.jpg",
    rating: 4.7,
    hot: 9560,
    description: "中国科幻文学的里程碑作品，讲述了地球文明与三体文明的宇宙级对抗，展现了宇宙的黑暗森林法则。",
    publishDate: "2008-01-01",
    genre: "科幻"
  },
  {
    id: 4,
    title: "活着",
    author: "余华",
    coverUrl: "https://picsum.photos/seed/book4/200/300.jpg",
    rating: 4.6,
    hot: 8730,
    description: "一个人一生的故事，这是一个历尽世间沧桑和磨难老人的人生感言，是一幕演绎人生苦难经历的戏剧。",
    publishDate: "1993-01-01",
    genre: "文学"
  },
  {
    id: 5,
    title: "小王子",
    author: "安托万·德·圣埃克苏佩里",
    coverUrl: "https://picsum.photos/seed/book5/200/300.jpg",
    rating: 4.9,
    hot: 9210,
    description: "一个来自外星球的小王子的故事，充满了诗意和哲理，是写给成年人也写给孩子的童话。",
    publishDate: "1943-04-06",
    genre: "童话"
  },
  {
    id: 6,
    title: "围城",
    author: "钱钟书",
    coverUrl: "https://picsum.photos/seed/book6/200/300.jpg",
    rating: 4.5,
    hot: 7890,
    description: "中国现代文学经典之作，以幽默讽刺的笔调描绘了知识分子的生活和精神困境。",
    publishDate: "1947-01-01",
    genre: "文学"
  },
  {
    id: 7,
    title: "红楼梦",
    author: "曹雪芹",
    coverUrl: "https://picsum.photos/seed/book7/200/300.jpg",
    rating: 4.9,
    hot: 9430,
    description: "中国古典小说的巅峰之作，通过贾宝玉、林黛玉等人的爱情悲剧，展现了封建社会的兴衰史。",
    publishDate: "1791-01-01",
    genre: "古典文学"
  },
  {
    id: 8,
    title: "霍乱时期的爱情",
    author: "加西亚·马尔克斯",
    coverUrl: "https://picsum.photos/seed/book8/200/300.jpg",
    rating: 4.6,
    hot: 8120,
    description: "一段跨越半个多世纪的爱情史诗，被誉为'人类有史以来最伟大的爱情小说'。",
    publishDate: "1985-01-01",
    genre: "文学"
  },
  {
    id: 9,
    title: "1984",
    author: "乔治·奥威尔",
    coverUrl: "https://picsum.photos/seed/book9/200/300.jpg",
    rating: 4.7,
    hot: 8870,
    description: "反乌托邦小说的经典之作，描绘了一个令人窒息的极权主义社会，对现代社会具有深刻的警示意义。",
    publishDate: "1949-06-08",
    genre: "科幻"
  },
  {
    id: 10,
    title: "挪威的森林",
    author: "村上春树",
    coverUrl: "https://picsum.photos/seed/book10/200/300.jpg",
    rating: 4.4,
    hot: 7650,
    description: "一个关于青春、爱情与成长的故事，以细腻的笔触描绘了年轻人内心的迷茫与挣扎。",
    publishDate: "1987-09-04",
    genre: "文学"
  }
]