export interface ApiResult<T> {
  code: number
  message: string
  data: T
}

export interface PageResult<T> {
  records: T[]
  total: number
  page: number
  size: number
}

export interface ArticleListItem {
  id: number
  title: string
  slug: string
  excerpt: string
  cover?: string
  viewCount: number
  likeCount: number
  tags: string[]
  createTime: string
}

export interface ArticleDetail extends ArticleListItem {
  content: string
  status: number
  updateTime: string
}

export interface Tag {
  id: number
  name: string
}

export interface Comment {
  id: number
  articleId: number
  parentId?: number
  nickname: string
  content: string
  createTime: string
  replies?: Comment[]
}

export interface LoginResponse {
  accessToken: string
  refreshToken: string
  username: string
  nickname: string
  avatar?: string
}

export interface ArticleFormData {
  title: string
  slug?: string
  content: string
  excerpt?: string
  cover?: string
  status: number
  tags: string[]
}

export interface LikeResult {
  liked: boolean
  likeCount: number
  message: string
}
