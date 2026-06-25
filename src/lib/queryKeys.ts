/** 管理端文章列表 query key */
export const adminArticleKeys = {
  all: ['admin-articles'] as const,
  list: (page: number, size: number) => [...adminArticleKeys.all, page, size] as const,
  stats: ['admin-stats'] as const,
}
