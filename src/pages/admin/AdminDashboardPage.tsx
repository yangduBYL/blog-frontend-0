import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { ChevronRight, FileText, Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { adminApi } from '@/lib/api'
import { adminArticleKeys } from '@/lib/queryKeys'
import { formatDate } from '@/lib/utils'

export default function AdminDashboardPage() {
  const { data: statsData, isLoading: statsLoading } = useQuery({
    queryKey: adminArticleKeys.stats,
    queryFn: () => adminApi.getStats(),
    refetchOnMount: 'always',
  })

  const { data: listData, isLoading: listLoading } = useQuery({
    queryKey: adminArticleKeys.list(1, 5),
    queryFn: () => adminApi.listArticles(1, 5),
    refetchOnMount: 'always',
  })

  const total = statsData?.data.total ?? 0
  const recent = listData?.data.records ?? []
  const isLoading = statsLoading || listLoading

  return (
    <div>
      <div className="mb-8 flex items-center justify-between">
        <h1 className="text-2xl font-bold">概览</h1>
        <Link to="/admin/articles/new">
          <Button>
            <Plus className="h-4 w-4" />
            写文章
          </Button>
        </Link>
      </div>

      <div className="mb-8 grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="text-base text-[var(--color-muted-foreground)]">文章总数</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold tabular-nums">{statsLoading ? '...' : total}</p>
            {!isLoading && (
              <p className="mt-1 text-xs text-[var(--color-muted-foreground)]">
                与数据库实时同步，增删后立即更新
              </p>
            )}
          </CardContent>
        </Card>
      </div>

      <div>
        <h2 className="mb-4 flex items-center gap-2 text-lg font-semibold">
          <FileText className="h-5 w-5" />
          最近文章
          {!isLoading && <span className="text-sm font-normal text-[var(--color-muted-foreground)]">({recent.length} 篇)</span>}
        </h2>

        {listLoading ? (
          <div className="space-y-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-24 animate-pulse rounded-xl bg-[var(--color-accent)]" />
            ))}
          </div>
        ) : recent.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center text-[var(--color-muted-foreground)]">
              暂无文章，点击上方「写文章」开始创作
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {recent.map((article) => (
              <Link
                key={article.id}
                to={`/admin/articles/${article.id}/edit`}
                className="block"
              >
                <Card className="transition hover:border-[var(--color-primary)] hover:shadow-md">
                  <CardContent className="flex items-center justify-between gap-4 p-5">
                    <div className="min-w-0 flex-1">
                      <h3 className="truncate font-medium">{article.title}</h3>
                      <p className="mt-1 truncate text-sm text-[var(--color-muted-foreground)]">
                        {article.excerpt || article.slug}
                      </p>
                      <div className="mt-2 flex flex-wrap items-center gap-2">
                        <span className="text-xs text-[var(--color-muted-foreground)]">
                          {formatDate(article.createTime)}
                        </span>
                        <span className="text-xs text-[var(--color-muted-foreground)]">
                          {article.viewCount} 阅读
                        </span>
                        {article.tags?.slice(0, 3).map((tag) => (
                          <Badge key={tag} variant="secondary" className="text-xs">
                            {tag}
                          </Badge>
                        ))}
                      </div>
                    </div>
                    <ChevronRight className="h-5 w-5 shrink-0 text-[var(--color-muted-foreground)]" />
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
