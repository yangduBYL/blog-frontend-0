import { publicClient, adminClient } from '@/lib/axios'
import type {
  ApiResult,
  ArticleDetail,
  ArticleFormData,
  ArticleListItem,
  Comment,
  LikeResult,
  LoginResponse,
  PageResult,
  Tag,
} from '@/types'

export interface ArticleStats {
  total: number
}

/** 游客端：文章浏览、点赞 */
export const articleApi = {
  list: (page = 1, size = 10, tag?: string) =>
    publicClient.get<unknown, ApiResult<PageResult<ArticleListItem>>>('/articles', {
      params: { page, size, tag },
    }),
  detail: (slug: string) =>
    publicClient.get<unknown, ApiResult<ArticleDetail>>(`/articles/${slug}`),
  like: (id: number) =>
    publicClient.post<unknown, ApiResult<LikeResult>>(`/articles/${id}/like`),
  unlike: (id: number) =>
    publicClient.delete<unknown, ApiResult<LikeResult>>(`/articles/${id}/like`),
  likeStatus: (id: number) =>
    publicClient.get<unknown, ApiResult<boolean>>(`/articles/${id}/like/status`),
}

/** 游客端：标签 */
export const tagApi = {
  list: () => publicClient.get<unknown, ApiResult<Tag[]>>('/tags'),
}

/** 游客端：评论（无需登录） */
export const commentApi = {
  list: (articleId: number) =>
    publicClient.get<unknown, ApiResult<Comment[]>>('/comments', { params: { articleId } }),
  create: (data: {
    articleId: number
    parentId?: number
    nickname: string
    email?: string
    content: string
  }) => publicClient.post<unknown, ApiResult<Comment>>('/comments', data),
}

/** 管理端：需 JWT 鉴权 */
export const adminApi = {
  login: (username: string, password: string) =>
    publicClient.post<unknown, ApiResult<LoginResponse>>('/admin/login', { username, password }),
  getStats: () =>
    adminClient.get<unknown, ApiResult<ArticleStats>>('/admin/stats'),
  listArticles: (page = 1, size = 10) =>
    adminClient.get<unknown, ApiResult<PageResult<ArticleListItem>>>('/admin/articles', {
      params: { page, size },
    }),
  getArticle: (id: number) =>
    adminClient.get<unknown, ApiResult<ArticleDetail>>(`/admin/articles/${id}`),
  createArticle: (data: ArticleFormData) =>
    adminClient.post<unknown, ApiResult<ArticleDetail>>('/admin/articles', data),
  updateArticle: (id: number, data: ArticleFormData) =>
    adminClient.put<unknown, ApiResult<ArticleDetail>>(`/admin/articles/${id}`, data),
  deleteArticle: (id: number) =>
    adminClient.delete<unknown, ApiResult<void>>(`/admin/articles/${id}`),
  upload: (file: File) => {
    const formData = new FormData()
    formData.append('file', file)
    return adminClient.post<unknown, ApiResult<{ url: string }>>('/admin/upload', formData)
  },
}
